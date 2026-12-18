import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assertSameCandidate } from "../sourceBaseline.mjs";
import { validateCriteria } from "./criteria.mjs";
import { bundle } from "./hostedEvidence.mjs";
import { checkDigest } from "./integrity.mjs";
import { checkInstalledReact } from "./runtime.mjs";
import { logDirectory, replay } from "./taskReplay.mjs";

export function assignment(name, digest, browser, directory = "test/tasks") {
  assert.match(name, /^[a-z0-9][a-z0-9-]*$/, "Use a public assignment name");
  const criteriaFile = `${directory}/${name}.json`;
  const bytes = readFileSync(criteriaFile);
  checkDigest(digest, bytes);
  const criteria = JSON.parse(bytes);
  validateCriteria(criteria);
  assert.ok(
    criteria.environment,
    "An environment-specific assignment is required",
  );
  assert.equal(
    criteria.environment.browser,
    browser,
    "Wrong assignment browser",
  );
  return { criteria, criteriaFile };
}

function run() {
  const { GITHUB_SHA: head, TEST_BROWSER: browser } = process.env;
  const [name, digest, ...extra] = process.argv.slice(2);
  assert.equal(extra.length, 0);
  const { criteria, criteriaFile } = assignment(name, digest, browser);
  assertSameCandidate({ head, dirty: false });
  checkInstalledReact(criteria.environment);
  const dir = logDirectory();
  console.log("Regression log:", path.join(dir, "run.log"));
  const { summary } = replay({ criteria, criteriaFile, head }, dir);
  // Full selection also lets a clone recompute the plan without TypeScript.
  execFileSync(
    process.execPath,
    ["scripts/verify.mjs", "--full", "--criteria", criteriaFile],
    { stdio: "inherit" },
  );
  const report = JSON.parse(readFileSync(".verification/report.json"));
  const gate = path.dirname(report.checks[0].log);
  assert.match(gate, /^\.verification\/run-[\w-]+$/);
  const checker = "scripts/verify/readiness.mjs";
  const record = path.join(dir, "record.json");
  const seal = execFileSync(
    process.execPath,
    [
      checker,
      "seal",
      criteriaFile,
      path.join(gate, "report.json"),
      path.relative(process.cwd(), summary),
      record,
    ],
    { encoding: "utf8" },
  ).trim();
  const bytes = readFileSync(record);
  checkDigest(seal, bytes);
  const sealed = JSON.parse(bytes);
  assert.equal(sealed.criteriaDigest, digest);
  assert.equal(sealed.head, head);
  const output = ".verification/hosted";
  const receipt = bundle(sealed, criteriaFile, output, {
    workspace: process.cwd(),
    repository: process.env.GITHUB_REPOSITORY,
    runId: process.env.GITHUB_RUN_ID,
    attempt: process.env.GITHUB_RUN_ATTEMPT,
  });
  // A valid replay and gate still need external decisions. Do not convert
  // other checker failures into success or authorise those decisions here.
  const check = spawnSync(
    process.execPath,
    [checker, "check", criteriaFile, path.join(output, "record.json"), receipt],
    { encoding: "utf8" },
  );
  if (check.error) throw check.error;
  assert.ok(
    check.status === 1 && check.stdout,
    check.stderr || "Expected pending decisions",
  );
  const decision = JSON.parse(check.stdout);
  assert.ok(decision.pending.includes("ci"));
  console.log(check.stdout);
  console.log("Regression passed:", criteria.target);
  console.log("Preserved:", criteria.preserve);
  console.log("Hosted record SHA-256:", receipt);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) run();
