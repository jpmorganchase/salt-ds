import assert from "node:assert/strict";
import { lstatSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { issueReference } from "../componentReport.mjs";
import { assertSameCandidate } from "../sourceBaseline.mjs";
import { checkAppEvidence } from "./appEvidence.mjs";
import {
  testName,
  validateCriteria,
  verifyAssignedTests,
} from "./criteria.mjs";
import { artifactPath, checkHost, rebaseSuite } from "./hostedEvidence.mjs";
import { checkDigest, sha256 } from "./integrity.mjs";
import { browserRuns, changes, plan, verifyBrowserResults } from "./plan.mjs";
import { verificationReview } from "./review.mjs";
import { checkRuntime } from "./runtime.mjs";

// These are the local gates for a component source change. Unit-only runs or
// documentation-only plans cannot establish that a production fix was tested.
const gates = [
  "environment",
  "changesets",
  "icons",
  "biome",
  "prettier",
  "stylelint",
  "jsdoc",
  "types",
  "react19",
  "unit",
  "calendar",
  "calendar-london",
  "build",
  "consumer",
  "browser",
  "candidate",
];

function nonempty(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function read(file) {
  assert.ok(lstatSync(file).isFile(), `Expected a regular file: ${file}`);
  const data = readFileSync(file);
  assert.ok(data.length, `Empty evidence: ${file}`);
  return data;
}

function regression(criteria, summary, dir, capture, workspace) {
  const { task, file, target, message } = criteria;
  assert.equal(summary.issue, issueReference(task));
  assert.equal(summary.file, file);
  assert.equal(summary.message, message);
  assert.equal(sha256(capture(file, true)), summary.testSha256, "Changed test");
  assert.ok(summary.before.failure.includes(message), "Wrong failure");

  const paths = workspace ? path.posix : path;
  const traces = new Set();
  for (const phase of ["before", "after"]) {
    const before = phase === "before";
    const status = before ? "failed" : "passed";
    const result = summary[phase];
    assert.equal(result.name, target);
    assert.equal(result.status, status);
    const raw = JSON.parse(capture(paths.join(dir, phase, "results.json")));
    assert.equal(raw.success, !before);
    assert.equal(raw.numPassedTests, before ? 0 : 1);
    assert.equal(raw.numFailedTests, before ? 1 : 0);
    assert.equal(raw.testResults.length, 1);
    const [suite] = raw.testResults;
    if (workspace) rebaseSuite(suite, workspace);
    const root = before ? path.join(dir, "source") : process.cwd();
    assert.equal(suite.name, path.resolve(root, file));
    const active = suite.assertionResults.filter((t) => t.status !== "skipped");
    assert.equal(active.length, 1);
    if (criteria.environment)
      checkRuntime(active[0].meta?.salt, criteria.environment, phase);
    assert.equal(testName(active[0]), target);
    assert.equal(active[0].status, status);
    if (before) {
      const { failureMessages: messages, meta } = active[0];
      assert.equal(messages.length, 1);
      const stackOnly =
        summary.browser === "webkit" &&
        meta?.salt?.browser === "webkit" &&
        messages[0]
          .split("\n")
          .every((line) =>
            /^[^@\s]*@(?:\[native code\]|https?:\/\/\S+:\d+:\d+)$/.test(line),
          );
      if (stackOnly || meta?.saltFailure !== undefined)
        assert.deepEqual(
          meta.saltFailure,
          { name: "AssertionError", message: summary.before.failure },
          "Wrong assertion",
        );
      if (!stackOnly)
        assert.ok(
          messages[0].includes(summary.before.failure),
          "Wrong assertion",
        );
    }
    assert.equal(path.posix.dirname(result.trace), phase);
    assert.ok(
      result.trace.endsWith(".trace.zip") && !result.trace.includes("\\"),
    );
    const trace = capture(paths.join(dir, result.trace));
    assert.equal(trace.readUInt32LE(0), 0x04034b50, "Expected a ZIP trace");
    traces.add(sha256(trace));
  }
  assert.equal(traces.size, 2, "Reused trace");
}

function browserEvidence(criteria, report, dir, capture, react, workspace) {
  const pathsApi = workspace ? path.posix : path;
  const runs = browserRuns(report.selection);
  const paths = runs.map((_, index) =>
    pathsApi.join(
      dir,
      runs.length === 1 ? "browser.json" : `browser-${index + 1}.json`,
    ),
  );
  assert.deepEqual(report.browserReports, paths);
  const results = paths.map((file) => JSON.parse(capture(file)));
  const start = Date.parse(report.startedAt);
  for (const result of results) {
    if (workspace)
      for (const suite of result.testResults) rebaseSuite(suite, workspace);
    assert.ok(
      Number.isFinite(report.durationMs) &&
        result.startTime >= start &&
        result.startTime <= start + report.durationMs,
      "Browser report outside the verification window",
    );
    assert.equal(result.success, true);
    assert.equal(result.numFailedTests, 0);
    const active = result.testResults
      .flatMap((s) => s.assertionResults)
      .filter((t) => t.status !== "skipped" && t.status !== "todo");
    assert.equal(active.length, result.numPassedTests);
    assert.ok(active.every((t) => t.status === "passed"));
  }
  verifyBrowserResults(results, report.selection.files, {
    react,
    runtime: criteria.environment,
  });
  verifyAssignedTests(criteria, report.selection.files, results);
}

// Parse and hash the same bytes. Resolve the run's expected paths from the
// operator's inputs instead of following arbitrary log paths in a report.
async function collect(criteriaFile, reportFile, summaryFile, hosted, archive) {
  if (hosted) checkHost(hosted);
  const paths = hosted ? path.posix : path;
  const hashes = new Map();
  function capture(file, checkout = false) {
    const data = read(
      hosted && !checkout ? path.join(archive, artifactPath(file)) : file,
    );
    hashes.set(file, sha256(data));
    return data;
  }
  const criteria = JSON.parse(capture(criteriaFile, true));
  validateCriteria(criteria);
  if (hosted) assert.ok(criteria.environment, "Missing hosted environment");
  const { task, base, questions, appRequired, journey } = criteria;
  // Dropping the opt-in field must not downgrade this reserved assignment.
  if (journey !== undefined || task === "DEMO-910") {
    assert.equal(journey, "table-variants", "Unknown journey");
    assert.ok(appRequired, "Journey requires app evidence");
    // Pin the assignment to the trusted checker, not the writer's checkout.
    const pinned = new URL(
      "../../test/tasks/table-variants.json",
      import.meta.url,
    );
    assert.deepEqual(
      criteria,
      JSON.parse(read(pinned)),
      "Wrong journey criteria",
    );
  }
  const current = changes(base);
  assert.equal(current.dirty, false, "Dirty checkout");
  assert.equal(current.base, base, "Expected the exact merge base");
  const { head } = current;
  const report = JSON.parse(capture(reportFile));
  const summary = JSON.parse(capture(summaryFile));
  if (criteria.environment) {
    checkRuntime(summary, criteria.environment, "Replay");
    checkRuntime(report.runtime, criteria.environment, "Local gate");
  }
  for (const input of [report, summary]) {
    assert.equal(input.dirty, false);
    assert.equal(input.base, base);
    assert.equal(input.head, head, "Stale candidate");
  }
  assert.equal(report.version, 1);
  assert.equal(report.task, task);
  assert.equal(report.scope, "local");
  assert.equal(report.status, "pass");
  assert.ok(!report.error);
  assert.deepEqual(report.changedFiles, current.changedFiles);
  const review = verificationReview(current);
  assert.deepEqual(report.verificationReview, review);
  const selection = await plan(
    current,
    report.selection.reason === "Full run requested",
  );
  assert.ok(selection.packages.length, "No component source changes");
  assert.deepEqual(report.selection, selection);

  const dir = paths.dirname(reportFile);
  assert.deepEqual(
    report.checks.map((check) => check.id),
    gates,
    "Incomplete local gate",
  );
  for (const check of report.checks) {
    assert.equal(check.status, "pass", check.id);
    assert.equal(check.log, paths.join(dir, `${check.id}.log`));
    const data = capture(check.log);
    if (check.id === "candidate") {
      const state = { head, dirty: false };
      assert.deepEqual(JSON.parse(data), { before: state, after: state });
    }
  }
  const { version } = JSON.parse(capture("node_modules/react/package.json"));
  const react = Number.parseInt(version, 10);
  assert.ok(Number.isInteger(react), "Missing candidate React version");
  assert.equal(summary.react, version, "Replay used a different React version");
  browserEvidence(criteria, report, dir, capture, react, hosted?.workspace);
  regression(
    criteria,
    summary,
    paths.dirname(summaryFile),
    capture,
    hosted?.workspace,
  );
  assertSameCandidate(current);
  const required = ["ci"];
  if (appRequired) required.push("app");
  if (journey) required.push("probe");
  if (review.status === "required") required.push("verificationReview");
  return {
    version: 1,
    ...(hosted && { hosted }),
    task,
    base,
    head,
    reportFile,
    summaryFile,
    hashes: Object.fromEntries(hashes),
    ...(criteria.environment && {
      environment: criteria.environment,
      criteriaDigest: hashes.get(criteriaFile),
    }),
    required,
    questions,
  };
}

const [command, criteria, first, second, third, ...extra] =
  process.argv.slice(2);
if (
  !criteria ||
  !first ||
  !second ||
  extra.length ||
  (command !== "check" && !(command === "seal" && third))
) {
  throw new Error(
    "Usage: readiness.mjs seal <criteria> <report> <summary> <record> or readiness.mjs check <criteria> <record> <digest> [decisions]",
  );
}

if (command === "seal") {
  const record = await collect(criteria, first, second);
  const data = `${JSON.stringify(record, null, 2)}\n`;
  writeFileSync(third, data, { flag: "wx" });
  console.log(sha256(data));
} else {
  const bytes = read(first);
  checkDigest(second, bytes);
  const record = JSON.parse(bytes);
  const current = await collect(
    criteria,
    record.reportFile,
    record.summaryFile,
    record.hosted,
    path.dirname(first),
  );
  assert.deepEqual(current, record, "Criteria or evidence changed");
  // External findings must come from a trusted maintainer. A digest binds
  // those findings to one run but cannot authenticate the maintainer.
  const decisions = third ? JSON.parse(read(third)) : {};
  if (third) assert.equal(decisions.digest, second, "Stale decisions");
  const required = new Set(record.required);
  const journey = required.has("probe");
  for (const key of Object.keys(decisions)) {
    if (key === "digest") continue;
    assert.ok(
      ["ci", "app", "verificationReview"].includes(key) ||
        (journey && key === "probe"),
      "Unknown decision",
    );
    required.add(key);
    const decision = decisions[key];
    if (key === "app" && record.environment?.app && decision?.status === "pass")
      checkAppEvidence(decision, record, record.environment);
    if (
      journey &&
      (key === "app" || key === "probe") &&
      decision?.status === "pass"
    ) {
      assert.ok(nonempty(decision.evidence), "Missing journey evidence");
      assert.match(
        decision.digest ?? "",
        /^[0-9a-f]{64}$/,
        "Missing journey digest",
      );
      const { checkJourney } = await import("../../test/journeys/evidence.mjs");
      checkJourney(decision.evidence, decision.digest, key, record.head);
    }
  }
  const pending = [...required].filter((id) => {
    const decision = decisions[id];
    const expected = id === "verificationReview" ? "approved" : "pass";
    return decision?.status !== expected || !nonempty(decision.evidence);
  });
  const { task, base, head, questions } = record;
  const ready = !questions.length && !pending.length;
  const status = questions.length
    ? "awaiting human"
    : ready
      ? "ready for review"
      : "component verified";
  console.log(
    JSON.stringify({ task, base, head, status, pending, questions }, null, 2),
  );
  if (!ready) process.exitCode = 1;
}
