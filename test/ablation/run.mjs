import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  checkDigest,
  hashFile,
  inventory,
  sha256,
} from "../../scripts/verify/integrity.mjs";
import { replay } from "../historical/replay.mjs";
import { readReport, score } from "../historical/score.mjs";
import { snapshot } from "../historical/snapshot.mjs";
import {
  collect,
  component,
  id,
  prepare,
  summarize,
  writeJSON,
} from "./plan.mjs";

function run(reports, { plan, submissions }) {
  mkdirSync(reports);
  mkdirSync(".vitest", { recursive: true });
  let tests;
  function exercise(phase, revision, content) {
    const source = mkdtempSync(path.resolve(".vitest", "ab-"));
    const output = path.join(reports, phase);
    try {
      mkdirSync(output);
      snapshot(source, id, revision);
      const target = path.join(source, component);
      if (content) writeFileSync(target, content);
      const inputs = replay(id, { phase, source, output });
      tests ??= inputs;
      assert.deepEqual(inputs, tests, "Hidden tests changed during evaluation");
      if (content)
        assert.equal(hashFile(target), sha256(content), "Changed submission");
    } finally {
      rmSync(source, { recursive: true, force: true });
    }
  }
  exercise("parent", plan.parent);
  exercise("reference", plan.reference);
  // Validate the reproduction and passing controls before scoring any writer.
  grade(reports, "reference");
  for (const [slot, content] of Object.entries(submissions))
    exercise(slot, plan.parent, content);
}

function grade(reports, slot) {
  return score(id, (phase, env) =>
    readReport(reports, phase === "candidate" ? slot : phase, env),
  );
}

function card(reports, planDigest, { plan, submissions }) {
  const outcomes = {};
  for (const [slot, content] of Object.entries(submissions)) {
    const { targets, controls, unresolved, regressions, passed } = grade(
      reports,
      slot,
    );
    outcomes[slot] = {
      candidateSha256: sha256(content),
      targets,
      controls,
      unresolved,
      regressions,
      passed,
    };
  }
  // Only join condition labels to scores once every anonymous run has been graded.
  return {
    id,
    planDigest,
    evidenceSha256: sha256(JSON.stringify(inventory(reports))),
    rule: plan.rule,
    slots: plan.slots,
    outcomes,
    ...summarize(plan, outcomes),
  };
}

export function evaluate(dir, planDigest) {
  const trial = collect(dir, planDigest);
  const reports = path.join(dir, "reports");
  run(reports, trial);
  const result = card(reports, planDigest, trial);
  const digest = writeJSON(path.join(dir, "scorecard.json"), result);
  return check(dir, planDigest, digest);
}

export function check(dir, planDigest, digest) {
  const bytes = readFileSync(path.join(dir, "scorecard.json"));
  checkDigest(digest, bytes);
  const result = card(
    path.join(dir, "reports"),
    planDigest,
    collect(dir, planDigest),
  );
  assert.deepEqual(JSON.parse(bytes), result, "Changed trial evidence");
  return {
    digest,
    results: result.results,
    recommendation: result.recommendation,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [action, directory, ...args] = process.argv.slice(2);
  const dir = directory && path.resolve(directory);
  if (dir && action === "prepare" && !args.length) console.log(prepare(dir));
  else if (dir && action === "run" && args.length === 1)
    console.log(JSON.stringify(evaluate(dir, ...args), null, 2));
  else if (dir && action === "check" && args.length === 2)
    console.log(JSON.stringify(check(dir, ...args), null, 2));
  else
    throw new Error(
      "Usage: node test/ablation/run.mjs prepare DIR | run DIR PLAN_DIGEST | check DIR PLAN_DIGEST SCORE_DIGEST",
    );
}
