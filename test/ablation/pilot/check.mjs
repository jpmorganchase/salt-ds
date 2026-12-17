import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { git } from "../../../scripts/sourceBaseline.mjs";
import { checkDigest } from "../../../scripts/verify/integrity.mjs";
import { component, summarize } from "../plan.mjs";

// A clone contains the compact result. Only the original evaluator has the
// raw reports and traces needed for run.mjs check.
const bytes = readFileSync(new URL("scorecard.json", import.meta.url));
checkDigest(
  "4a1e91a0963d5c7f5b77724d8fa14efaa2d2f9a7f0e0d2a9d5cb3da0f7a8cf82",
  bytes,
);
const card = JSON.parse(bytes);
const manifest = readFileSync(new URL("plan.json", import.meta.url));
checkDigest(card.planDigest, manifest);
const plan = JSON.parse(manifest);
assert.deepEqual(card.slots, plan.slots);
assert.equal(card.rule, plan.rule);

// Every writer produced the reference file minus one explanatory comment.
const candidate = git("show", `${plan.reference}:${component}`).replace(
  "    // Arrow keys move focus independently of selection while inside the group.\n",
  "",
);
for (const outcome of Object.values(card.outcomes))
  checkDigest(outcome.candidateSha256, candidate);
const result = summarize(plan, card.outcomes);
assert.deepEqual(result.results, card.results);
assert.equal(result.recommendation, card.recommendation);
console.log(
  JSON.stringify(
    { archive: card.id, rawReportsChecked: false, ...result },
    null,
    2,
  ),
);
