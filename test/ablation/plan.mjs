import assert from "node:assert/strict";
import { randomInt } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { git } from "../../scripts/sourceBaseline.mjs";
import {
  checkDigest,
  hashFile,
  inventory,
  sha256,
} from "../../scripts/verify/integrity.mjs";
import cases from "../historical/cases.json" with { type: "json" };
import { criteria } from "../historical/evidence.mjs";

export const id = "S2b";
export const component =
  "packages/core/src/toggle-button-group/ToggleButtonGroup.tsx";
const editable = path.basename(component);
const arms = ["brief", "keyboard", "full"];
const blocks = 3;

export function readJSON(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

export function writeJSON(file, value) {
  const bytes = `${JSON.stringify(value, null, 2)}\n`;
  writeFileSync(file, bytes, { flag: "wx" });
  return sha256(bytes);
}

function materials() {
  const protocol = criteria(id);
  const fromParent = (file) => git("show", `${protocol.parent}:${file}`);
  const docs = "site/docs/components/toggle-button";
  const accessibility = fromParent(`${docs}/accessibility.mdx`);
  const start = accessibility.indexOf("## Keyboard interactions");
  assert.ok(start >= 0);
  const brief = `# Repair ToggleButtonGroup\n\n${cases[id].task}\n\nEdit only ${editable}. Work from these files alone. Tests are run separately.\n`;
  const prompts = {
    brief,
    keyboard: `${brief}\n${accessibility.slice(start)}`,
    full: `${brief}\n${accessibility}\n${fromParent(`${docs}/usage.mdx`)}`,
  };
  const source = Object.fromEntries(
    [
      component,
      "packages/core/src/toggle-button-group/ToggleButtonGroupContext.ts",
      "packages/core/src/toggle-button/ToggleButton.tsx",
    ].map((file) => [path.basename(file), fromParent(file)]),
  );
  return { protocol, prompts, source };
}

function assignment() {
  const slots = {};
  for (let block = 0; block < blocks; block++) {
    const remaining = [...arms];
    for (let i = 0; i < arms.length; i++) {
      const slot = String(block * arms.length + i + 1).padStart(2, "0");
      slots[slot] = remaining.splice(randomInt(remaining.length), 1)[0];
    }
  }
  return slots;
}

function manifest({ protocol, prompts, source }, slots) {
  assert.equal(Object.keys(slots).length, blocks * arms.length);
  for (let i = 0; i < blocks; i++) {
    const group = arms.map(
      (_, j) => slots[String(i * arms.length + j + 1).padStart(2, "0")],
    );
    assert.deepEqual(group.sort(), [...arms].sort(), "Unbalanced assignment");
  }
  return {
    ...protocol,
    evaluator: Object.fromEntries(
      ["test/ablation/plan.mjs", "test/ablation/run.mjs"].map((file) => [
        file,
        hashFile(file),
      ]),
    ),
    rule: "Exclude any arm with a control regression or fewer than two perfect runs. Prefer more perfect runs, then fewer prompt bytes. Otherwise inconclusive.",
    source: Object.fromEntries(
      Object.entries(source).map(([name, text]) => [name, sha256(text)]),
    ),
    guidance: Object.fromEntries(
      arms.map((arm) => [
        arm,
        {
          sha256: sha256(prompts[arm]),
          bytes: Buffer.byteLength(prompts[arm]),
        },
      ]),
    ),
    slots,
  };
}

export function prepare(dir) {
  const inputs = materials();
  const plan = manifest(inputs, assignment());
  mkdirSync(dir, { mode: 0o700 });
  for (const [slot, arm] of Object.entries(plan.slots)) {
    const packet = path.join(dir, "packets", slot);
    mkdirSync(packet, { recursive: true });
    for (const [file, text] of Object.entries({
      ...inputs.source,
      "TASK.md": inputs.prompts[arm],
    }))
      writeFileSync(path.join(packet, file), text, { flag: "wx" });
  }
  writeJSON(
    path.join(dir, "audit.json"),
    Object.fromEntries(
      Object.keys(plan.slots).map((slot) => [slot, "pending"]),
    ),
  );
  return writeJSON(path.join(dir, "plan.json"), plan);
}

// Freeze all nine submissions before running any candidate code.
export function collect(dir, digest) {
  const bytes = readFileSync(path.join(dir, "plan.json"));
  checkDigest(digest, bytes);
  const plan = JSON.parse(bytes);
  assert.deepEqual(
    plan,
    manifest(materials(), plan.slots),
    "Changed trial criteria",
  );
  const slots = Object.keys(plan.slots);
  const audit = readJSON(path.join(dir, "audit.json"));
  assert.deepEqual(
    audit,
    Object.fromEntries(slots.map((slot) => [slot, "clean"])),
    "Missing or compromised writer. Discard this trial.",
  );
  const packets = path.join(dir, "packets");
  // Reject links and special files before reading a writer's submission.
  const files = inventory(packets);
  const expected = {};
  const submissions = {};
  for (const [slot, arm] of Object.entries(plan.slots)) {
    const content = readFileSync(path.join(packets, slot, editable));
    submissions[slot] = content;
    for (const [name, digest] of Object.entries(plan.source))
      expected[`${slot}/${name}`] =
        name === editable ? sha256(content) : digest;
    expected[`${slot}/TASK.md`] = plan.guidance[arm].sha256;
  }
  assert.deepEqual(files, expected, "Changed packet inputs");
  return { plan, submissions };
}

export function summarize(plan, outcomes) {
  assert.deepEqual(
    Object.keys(outcomes).sort(),
    Object.keys(plan.slots).sort(),
    "Incomplete results",
  );
  const results = arms.map((arm) => {
    const runs = Object.entries(outcomes)
      .filter(([slot]) => plan.slots[slot] === arm)
      .map(([, run]) => run);
    assert.equal(runs.length, blocks);
    return {
      arm,
      bytes: plan.guidance[arm].bytes,
      perfect: runs.filter((run) => run.passed).length,
      regressions: runs.reduce(
        (count, run) => count + run.regressions.length,
        0,
      ),
    };
  });
  const eligible = results
    .filter((row) => row.perfect >= 2 && !row.regressions)
    .sort((a, b) => b.perfect - a.perfect || a.bytes - b.bytes);
  return { results, recommendation: eligible[0]?.arm ?? "inconclusive" };
}
