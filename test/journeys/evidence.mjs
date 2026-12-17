import assert from "node:assert/strict";
import { lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  assertSameCandidate,
  candidateState,
  git,
} from "../../scripts/sourceBaseline.mjs";
import {
  checkDigest,
  hashFile,
  sha256,
} from "../../scripts/verify/integrity.mjs";
import criteria from "../tasks/table-variants.json" with { type: "json" };

export const group =
  "packages/core/src/toggle-button-group/ToggleButtonGroup.tsx";
export const route = "/table/variants";
const example = "site/src/examples/table/Variants.tsx";
const options = ["Primary", "Secondary", "Tertiary"];

// Only these choices cross the reviewer boundary. Never execute commands from
// an agent report or use its strings as selectors, paths or URLs.
export function scenario(kind, args) {
  assert.ok(kind === "app" || kind === "probe");
  assert.equal(args.length, kind === "app" ? 0 : 2);
  const [choice = "Secondary", key = "ArrowRight"] = args;
  assert.ok(choice === "Secondary" || choice === "Tertiary", "Invalid choice");
  assert.ok(key === "ArrowRight" || key === "ArrowLeft", "Invalid arrow");
  const offset = key === "ArrowRight" ? 1 : 2;
  const preview = options[(options.indexOf(choice) + offset) % 3];
  return { kind, choice, key, preview };
}

export function assignment(head) {
  const { task, base } = criteria;
  assertSameCandidate({ head, dirty: false });
  assert.equal(
    git("merge-base", base, head).trim(),
    base,
    "Unrelated app baseline",
  );
  return {
    version: 1,
    task,
    base,
    head,
    route,
    example,
    exampleHash: hashFile(example),
    criteriaHash: hashFile("test/tasks/table-variants.json"),
  };
}

export const groupHash = (sha) => sha256(git("show", `${sha}:${group}`));

// Both builds must update the real table and preserve selection. Only the
// tab stop after leaving the group and the resulting focus should differ.
export function expected({ kind, choice, preview }, phase) {
  const probe = kind === "probe";
  const target = phase === "before" ? preview : choice;
  const state = (focus, selected, stop, divider = "On") => ({
    focus,
    checked: [selected, divider],
    stops: [stop, divider],
    variant: selected.toLowerCase(),
    divider: divider === "On" ? "tertiary" : "none",
  });
  const adjacent = probe ? "Off" : "On";
  return {
    initial: state("Before", "Primary", "Primary"),
    activated: state(probe ? choice : "Before", choice, choice),
    entered: state(choice, choice, choice),
    explored: state(preview, choice, preview),
    outside: state(adjacent, choice, target, adjacent),
    returned: state(target, choice, target, adjacent),
  };
}

export function validateRun(run, spec, phase, revision) {
  assert.equal(run.revision, revision);
  const url = new URL(run.url);
  assert.ok(
    url.port && url.href === `http://127.0.0.1:${url.port}${route}`,
    "Wrong app route",
  );
  assert.equal(
    run.groupHash,
    groupHash(revision),
    "Wrong ToggleButtonGroup build",
  );
  assert.match(run.bundle, /^[0-9a-f]{64}$/);
  assert.equal(run.loaded, run.bundle, "Wrong app response");
  assert.deepEqual(
    run.states,
    expected(spec, phase),
    `Unexpected ${phase} journey`,
  );
}

export function checkJourney(file, digest, kind, head = candidateState().head) {
  assert.ok(lstatSync(file).isFile());
  const bytes = readFileSync(file);
  checkDigest(digest, bytes);
  const record = JSON.parse(bytes);
  const task = assignment(head);
  assert.deepEqual(record.assignment, task, "Stale journey");
  const spec = scenario(kind, record.args);
  assert.deepEqual(record.scenario, spec);
  assert.equal(
    record.command,
    [
      "node test/journeys/toggle.mjs",
      kind === "app" ? "run" : "probe",
      ...record.args,
    ].join(" "),
  );
  assert.match(record.chromium, /^\d+(\.\d+)+$/);
  const seen = new Set();
  for (const [phase, revision] of [
    ["before", task.base],
    ["after", head],
  ]) {
    const run = record[phase];
    validateRun(run, spec, phase, revision);
    for (const [name, magic] of [
      ["trace.zip", "504b0304"],
      ["focus.png", "89504e470d0a1a0a"],
    ]) {
      const asset = path.join(path.dirname(file), phase, name);
      assert.ok(lstatSync(asset).isFile());
      const data = readFileSync(asset);
      assert.ok(
        data.subarray(0, 8).toString("hex").startsWith(magic),
        "Invalid artifact",
      );
      checkDigest(run.hashes[name], data);
      assert.ok(!seen.has(run.hashes[name]), "Reused artifact");
      seen.add(run.hashes[name]);
    }
  }
  assert.notEqual(
    record.before.bundle,
    record.after.bundle,
    "Reused app build",
  );
  assertSameCandidate({ head, dirty: false });
  return record;
}
