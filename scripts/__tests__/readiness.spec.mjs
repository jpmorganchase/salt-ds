import { cpSync, mkdirSync, readFileSync, unlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";
import { minimumReact } from "../../test/browser/componentTests.mjs";
import { feedback, recordRun } from "../verify/feedback.mjs";
import { bundle } from "../verify/hostedEvidence.mjs";
import { sha256 } from "../verify/integrity.mjs";
import { gitFixture } from "./gitFixture.mjs";

const checker = fileURLToPath(
  new URL("../verify/readiness.mjs", import.meta.url),
);
const file = "packages/core/src/__tests__/__e2e__/component.browser.test.tsx";
const source = "packages/core/src/Component.tsx";
const dir = ".verification/run";
const replay = ".vitest/regression";
const criteriaPath = ".verification/criteria.json";
const decisions = ".verification/decisions.json";
const reportPath = `${dir}/report.json`;
const summaryPath = `${replay}/summary.json`;
const record = ".verification/evidence.json";

async function fixture(onTestFinished, extraSuite, verifier = checker) {
  const { cwd, commit, write, opts } = await gitFixture(onTestFinished);
  const json = (file, data) => write(file, JSON.stringify(data));
  for (const d of [
    path.dirname(file),
    "node_modules/react",
    dir,
    `${replay}/before`,
    `${replay}/after`,
  ]) {
    mkdirSync(path.join(cwd, d), { recursive: true });
  }
  write(".gitignore", ".verification/\n.vitest/\nnode_modules/\n");
  if (extraSuite) {
    mkdirSync(path.join(cwd, path.dirname(extraSuite)), { recursive: true });
    write(extraSuite, "panels");
  }
  json("node_modules/react/package.json", { version: "18.3.1" });
  write(source, "old");
  const base = await commit();
  write(source, "new");
  write(file, "test");
  const head = await commit();
  const state = { head, dirty: false };
  const criteria = {
    task: "DEMO-421",
    base,
    file,
    target: "Menu > moves focus",
    message: "focus lost",
    preserve: "Menu > restores focus",
    appRequired: true,
    questions: [],
  };
  json(criteriaPath, criteria);
  const gates =
    "environment changesets icons biome prettier stylelint jsdoc types react19 unit calendar calendar-london build consumer browser candidate";
  const report = {
    ...state,
    base,
    version: 1,
    startedAt: new Date(1000).toISOString(),
    durationMs: 1000,
    status: "pass",
    scope: "local",
    task: criteria.task,
    changedFiles: [file, source].sort(),
    verificationReview: { status: "required", files: [file] },
    selection: {
      packages: ["@salt-ds/core"],
      compatibility: true,
      browser: "all",
      files: extraSuite ? [file, extraSuite].sort() : [file],
      reason: "Full run requested",
    },
    checks: gates.split(" ").map((id) => {
      const log = `${dir}/${id}.log`;
      write(log, "passed");
      return { id, status: "pass", log };
    }),
    browserReports: [`${dir}/browser.json`],
  };
  json(reportPath, report);
  json(`${dir}/candidate.log`, { before: state, after: state });
  const regular = {
    ancestorTitles: ["Menu"],
    title: "moves focus",
    status: "passed",
  };
  const adjacent = { ...regular, title: "restores focus" };
  const browser = {
    success: true,
    startTime: 1500,
    numPassedTests: 2,
    numFailedTests: 0,
    testResults: [
      { name: path.join(cwd, file), assertionResults: [regular, adjacent] },
    ],
  };
  json(report.browserReports[0], browser);
  const summary = {
    ...state,
    base,
    issue: criteria.task,
    react: "18.3.1",
    file,
    testSha256: sha256("test"),
    message: criteria.message,
  };
  for (const phase of ["before", "after"]) {
    const before = phase === "before";
    const trace = `${phase}/test.trace.zip`;
    const status = before ? "failed" : "passed";
    const failure = before ? criteria.message : undefined;
    summary[phase] = { name: criteria.target, status, failure, trace };
    write(`${replay}/${trace}`, `PK\x03\x04trace ${phase}`);
    const name = path.join(cwd, before ? `${replay}/source` : "", file);
    const test = {
      ...regular,
      status,
      failureMessages: before ? [`AssertionError: ${failure}`] : [],
    };
    json(`${replay}/${phase}/results.json`, {
      success: !before,
      numPassedTests: before ? 0 : 1,
      numFailedTests: before ? 1 : 0,
      testResults: [{ name, assertionResults: [test] }],
    });
  }
  json(summaryPath, summary);
  const run = (...args) => execa(process.execPath, [verifier, ...args], opts);
  const seal = async () =>
    (await run("seal", criteriaPath, reportPath, summaryPath, record)).stdout;
  const check = (digest, ...external) =>
    run("check", criteriaPath, record, digest, ...external);
  return {
    seal,
    check,
    cwd,
    write,
    json,
    commit,
    criteria,
    report,
    browser,
    adjacent,
    summary,
  };
}

const runtime = { browser: "webkit", react: "18.3.1" };
const app = { name: "Orders", route: "/orders" };

async function environmentFixture(onTestFinished) {
  const context = await fixture(onTestFinished);
  const { json, criteria, cwd, browser, summary, report } = context;
  json(criteriaPath, { ...criteria, environment: { ...runtime, app } });
  json(summaryPath, { ...summary, browser: runtime.browser });
  json(reportPath, { ...report, runtime });
  for (const test of browser.testResults[0].assertionResults)
    test.meta = { salt: runtime };
  json(report.browserReports[0], browser);
  for (const phase of ["before", "after"]) {
    const name = `${replay}/${phase}/results.json`;
    const result = JSON.parse(readFileSync(path.join(cwd, name), "utf8"));
    result.testResults[0].assertionResults[0].meta = { salt: runtime };
    json(name, result);
  }
  return context;
}

it("rechecks a hosted gate in a clean clone without dependencies or external approvals", async ({
  onTestFinished,
}) => {
  const { cwd, seal, report, browser, adjacent, json } =
    await environmentFixture(onTestFinished);
  await seal();
  const clone = path.join(cwd, ".verification/clone");
  await execa("git", ["clone", "--no-hardlinks", cwd, clone]);
  const archived = path.join(clone, ".verification/hosted");
  mkdirSync(path.dirname(archived));
  cpSync(path.join(cwd, criteriaPath), path.join(clone, criteriaPath));
  const digest = bundle(
    JSON.parse(readFileSync(path.join(cwd, record))),
    criteriaPath,
    archived,
    {
      workspace: cwd,
      repository: "jpmorganchase/salt-ds",
      runId: "123",
      attempt: "1",
    },
  );
  const receipt = path.join(archived, "record.json");
  const check = () =>
    execa(process.execPath, [checker, "check", criteriaPath, receipt, digest], {
      cwd: clone,
    });
  const pending = await check().catch((error) => error);
  expect(pending.exitCode).toBe(1);
  expect(JSON.parse(pending.stdout)).toMatchObject({
    head: report.head,
    status: "component verified",
    pending: ["ci", "app", "verificationReview"],
  });

  await execa("git", ["checkout", report.base], { cwd: clone });
  await expect(check()).rejects.toThrow(/Stale candidate/);
  await execa("git", ["checkout", report.head], { cwd: clone });
  const results = path.join(archived, report.browserReports[0]);
  adjacent.status = "skipped";
  browser.numPassedTests = 1;
  json(path.relative(cwd, results), browser);
  await expect(check()).rejects.toThrow(
    /Missing or failed: Menu > restores focus/,
  );
  unlinkSync(results);
  await expect(check()).rejects.toThrow(/ENOENT/);
}, 20000);

it("requires the original AssertionError when WebKit reports only stack frames", async ({
  onTestFinished,
}) => {
  const { seal, json, cwd, criteria } =
    await environmentFixture(onTestFinished);
  const file = `${replay}/before/results.json`;
  const result = JSON.parse(readFileSync(path.join(cwd, file), "utf8"));
  const test = result.testResults[0].assertionResults[0];
  const stack = "@[native code]\n@http://localhost:63315/test.tsx:207:105";
  const assertion = { name: "AssertionError", message: criteria.message };
  for (const [failure, raw] of [
    [undefined, stack],
    [{ ...assertion, message: "other failure" }, stack],
    [{ ...assertion, name: "Error" }, stack],
    [assertion, "AssertionError: other failure"],
  ]) {
    test.meta.saltFailure = failure;
    test.failureMessages = [raw];
    json(file, result);
    await expect(seal()).rejects.toThrow(/Wrong assertion/);
  }
  test.failureMessages = [stack];
  test.meta.saltFailure = assertion;
  json(file, result);
  await expect(seal()).resolves.toMatch(/^[0-9a-f]{64}$/);
}, 20000);

it("requires the requested browser and React in both replays and the gate, including the preserved behavior", async ({
  onTestFinished,
}) => {
  const { seal, json, cwd, summary, report, browser } =
    await environmentFixture(onTestFinished);
  json(summaryPath, { ...summary, browser: "chromium" });
  await expect(seal()).rejects.toThrow(
    /Replay requires webkit, observed chromium/,
  );
  json(summaryPath, { ...summary, browser: runtime.browser });
  json(reportPath, report);
  await expect(seal()).rejects.toThrow(
    /Local gate requires webkit, observed no browser/,
  );
  json(reportPath, { ...report, runtime: { ...runtime, react: "19.0.0" } });
  await expect(seal()).rejects.toThrow(/Local gate requires React 18.3.1/);
  json(reportPath, { ...report, runtime });
  for (const phase of ["before", "after"]) {
    const file = `${replay}/${phase}/results.json`;
    const results = JSON.parse(readFileSync(path.join(cwd, file), "utf8"));
    const test = results.testResults[0].assertionResults[0];
    test.meta.salt =
      phase === "before" ? { ...runtime, browser: "firefox" } : undefined;
    json(file, results);
    await expect(seal()).rejects.toThrow(`${phase} requires webkit`);
    test.meta.salt = runtime;
    json(file, results);
  }
  browser.testResults[0].assertionResults[1].meta.salt = {
    ...runtime,
    react: "18.2.0",
  };
  json(report.browserReports[0], browser);
  await expect(seal()).rejects.toThrow(/requires React 18.3.1/);
}, 20000);

it("keeps a named consumer app pending until its retained observation rechecks", async ({
  onTestFinished,
}) => {
  const { seal, check, json, write, report, cwd } =
    await environmentFixture(onTestFinished);
  const digest = await seal();
  const approvals = {
    digest,
    ci: { status: "pass", evidence: "CI run" },
    verificationReview: {
      status: "approved",
      evidence: "Independent maintainer",
    },
  };
  json(decisions, approvals);
  const pending = await check(digest, decisions).catch((error) => error);
  expect(JSON.parse(pending.stdout).pending).toEqual(["app"]);
  json(decisions, {
    ...approvals,
    app: { status: "pass", evidence: "a link" },
  });
  await expect(check(digest, decisions)).rejects.toThrow();
  const observation = {
    version: 1,
    task: report.task,
    base: report.base,
    head: report.head,
    runtime,
    app,
    status: "pass",
    criteriaDigest: sha256(readFileSync(path.join(cwd, criteriaPath))),
    loadedSaltSha: report.head,
    artifact: { file: "focus.log", sha256: sha256("focus moved") },
  };
  const evidence = ".verification/observation.json";
  json(evidence, observation);
  write(".verification/focus.log", "focus moved");
  json(decisions, {
    ...approvals,
    app: {
      status: "pass",
      evidence,
      digest: sha256(JSON.stringify(observation)),
    },
  });
  expect(JSON.parse((await check(digest, decisions)).stdout).pending).toEqual(
    [],
  );
  write(".verification/focus.log", "focus stayed");
  await expect(check(digest, decisions)).rejects.toThrow(/digest mismatch/);
}, 20000);

it("resolves only the matching open cause from rechecked local evidence and reopens on recurrence", async ({
  onTestFinished,
}) => {
  const { cwd, report, seal, write } = await fixture(onTestFinished);
  const history = path.join(cwd, ".verification");
  const cause = ["--cause", "focus"];
  const observe = (task, event = "escaped-regression") => {
    recordRun({ ...report, task }, history);
    return feedback(history, ["--task", task, "--event", event, ...cause])
      .causes[0];
  };
  const digest = await seal();
  const resolve = (hash) =>
    execa(
      process.execPath,
      [
        path.join(path.dirname(checker), "feedback.mjs"),
        ...cause,
        "--resolve",
        criteriaPath,
        "--seal",
        record,
        "--digest",
        hash,
      ],
      { cwd },
    );
  recordRun(report, history);
  observe("DEMO-422");
  await expect(resolve(digest)).rejects.toThrow(/open task/);
  observe(report.task);
  await expect(resolve("0".repeat(64))).rejects.toThrow(
    /recheck current component evidence/,
  );
  expect(feedback(history, []).causes[0].resolutions).toBe(0);
  const result = JSON.parse((await resolve(digest)).stdout);
  expect(result.causes[0]).toMatchObject({
    status: "resolved",
    tasks: 2,
    openTasks: 0,
    resolutions: 1,
  });
  expect(observe(report.task).status).toBe("resolved");
  expect(observe("DEMO-423")).toMatchObject({
    status: "actionable",
    tasks: 3,
    openTasks: 1,
    resolutions: 1,
  });
  await expect(resolve(digest)).rejects.toThrow(/open task/);
  observe(report.task, "review-finding");
  await expect(resolve(digest)).rejects.toThrow(/already used/);
  write(source, "dirty");
  await expect(resolve(digest)).rejects.toThrow(
    /recheck current component evidence/,
  );
}, 20000);

it("requires current external decisions even for a fully verified component", async ({
  onTestFinished,
}) => {
  const { seal, check, json } = await fixture(onTestFinished);
  const digest = await seal();
  const pending = await check(digest).catch((error) => error);
  expect(pending.exitCode).toBe(1);
  expect(JSON.parse(pending.stdout)).toMatchObject({
    status: "component verified",
    pending: ["ci", "app", "verificationReview"],
  });
  const pass = { status: "pass", evidence: "test proof" };
  const approved = { status: "approved", evidence: "independent review" };
  json(decisions, {
    digest,
    ci: pass,
    app: pass,
    verificationReview: approved,
  });
  const result = await check(digest, decisions);
  expect(JSON.parse(result.stdout)).toMatchObject({
    status: "ready for review",
    pending: [],
  });
  json(decisions, { digest, probe: pass });
  await expect(check(digest, decisions)).rejects.toThrow(/Unknown decision/);
  json(decisions, {
    digest: "old",
    ci: pass,
    app: pass,
    verificationReview: approved,
  });
  await expect(check(digest, decisions)).rejects.toThrow(/Stale decisions/);
  json(decisions, {
    digest,
    ci: { status: "fail", evidence: "failure" },
    app: pass,
    verificationReview: pass,
  });
  await expect(check(digest, decisions)).rejects.toMatchObject({
    exitCode: 1,
    stdout: expect.stringContaining("verificationReview"),
  });
}, 20000);

it("rejects an unknown, disabled or substituted app journey", async ({
  onTestFinished,
}) => {
  const { json, criteria, seal } = await fixture(onTestFinished);
  json(criteriaPath, { ...criteria, task: "DEMO-910" });
  await expect(seal()).rejects.toThrow(/Unknown journey/);
  json(criteriaPath, { ...criteria, journey: "other" });
  await expect(seal()).rejects.toThrow(/Unknown journey/);
  const pilot = { ...criteria, journey: "table-variants" };
  json(criteriaPath, { ...pilot, appRequired: false });
  await expect(seal()).rejects.toThrow(/requires app evidence/);
  json(criteriaPath, pilot);
  await expect(seal()).rejects.toThrow(/Wrong journey criteria/);
});

it("requires separate, digest-bound app and probe evidence for the pilot", async ({
  onTestFinished,
}) => {
  // Give this disposable repository a trusted checkout pinned to its own
  // merge base. An ordinary Git fixture cannot have the real pilot's commit.
  const trusted = ".verification/trusted";
  const { cwd, json, criteria, seal, check } = await fixture(
    onTestFinished,
    undefined,
    `${trusted}/scripts/verify/readiness.mjs`,
  );
  for (const name of [
    "scripts",
    "test/browser/componentTests.mjs",
    "test/journeys/evidence.mjs",
  ]) {
    cpSync(name, path.join(cwd, trusted, name), { recursive: true });
  }
  mkdirSync(path.join(cwd, trusted, "test/tasks"), { recursive: true });
  const pilot = { ...criteria, journey: "table-variants" };
  json(`${trusted}/test/tasks/table-variants.json`, pilot);
  json(criteriaPath, pilot);
  const digest = await seal();
  const pending = await check(digest).catch((error) => error);
  expect(JSON.parse(pending.stdout).pending).toEqual([
    "ci",
    "app",
    "probe",
    "verificationReview",
  ]);
  for (const kind of ["app", "probe"]) {
    json(decisions, {
      digest,
      [kind]: { status: "pass", evidence: "trust me" },
    });
    await expect(check(digest, decisions)).rejects.toThrow(
      /Missing journey digest/,
    );
    json(decisions, {
      digest,
      [kind]: { status: "pass", evidence: summaryPath, digest },
    });
    await expect(check(digest, decisions)).rejects.toThrow(/digest mismatch/);
  }
}, 20000);

it("keeps an unresolved product decision visible and blocks handover", async ({
  onTestFinished,
}) => {
  const { json, criteria, seal, check } = await fixture(onTestFinished);
  json(criteriaPath, {
    ...criteria,
    questions: ["Which control should receive focus?"],
  });
  const digest = await seal();
  await expect(check(digest)).rejects.toMatchObject({
    exitCode: 1,
    stdout: expect.stringContaining("awaiting human"),
  });
});

it("rejects substituted evidence, changed criteria and later commits", async ({
  onTestFinished,
}) => {
  const { seal, check, cwd, json, write, criteria, commit } =
    await fixture(onTestFinished);
  const digest = await seal();
  await expect(check("wrong digest")).rejects.toThrow(/digest mismatch/);
  const trace = `${replay}/after/test.trace.zip`;
  write(trace, "PK\x03\x04different trace");
  await expect(check(digest)).rejects.toThrow(/evidence changed/);
  unlinkSync(path.join(cwd, trace));
  await expect(check(digest)).rejects.toThrow(/ENOENT/);
  write(trace, "PK\x03\x04trace after");
  json(criteriaPath, { ...criteria, appRequired: false });
  await expect(check(digest)).rejects.toThrow(/Criteria/);
  json(criteriaPath, criteria);
  write(source, "changed");
  await expect(check(digest)).rejects.toThrow(/Dirty checkout/);
  await commit();
  await expect(check(digest)).rejects.toThrow(/Stale candidate/);
}, 20000);

it("refuses an incomplete, stale or inconsistent run before sealing", async ({
  onTestFinished,
}) => {
  const { seal, json, report, browser, adjacent, summary } =
    await fixture(onTestFinished);
  for (const patch of [
    { task: "DEMO-422" },
    { scope: "unit" },
    { checks: report.checks.slice(1) },
    { verificationReview: { status: "unchanged", files: [] } },
  ]) {
    json(reportPath, { ...report, ...patch });
    await expect(seal()).rejects.toThrow(/AssertionError/);
  }
  for (const status of ["skip", "fail"]) {
    json(reportPath, {
      ...report,
      checks: report.checks.map((c) =>
        c.id === "types" ? { ...c, status } : c,
      ),
    });
    await expect(seal()).rejects.toThrow(/types/);
  }
  json(reportPath, report);
  json(summaryPath, { ...summary, head: summary.base });
  await expect(seal()).rejects.toThrow(/Stale candidate/);
  json(summaryPath, summary);
  json(report.browserReports[0], { ...browser, startTime: 500 });
  await expect(seal()).rejects.toThrow(/verification window/);
  browser.numPassedTests = 1;
  adjacent.status = "skipped";
  json(report.browserReports[0], browser);
  await expect(seal()).rejects.toThrow(/Missing or failed/);
}, 20000);

it("uses the candidate React version for skips and rejects a mismatched replay", async ({
  onTestFinished,
}) => {
  const [panels] = Object.keys(minimumReact);
  const { seal, json, summary } = await fixture(onTestFinished, panels);
  await expect(seal()).rejects.toThrow(/No browser tests passed in/);
  json("node_modules/react/package.json", { version: "17.0.2" });
  await expect(seal()).rejects.toThrow(/React version/);
  json(summaryPath, { ...summary, react: "17.0.2" });
  await expect(seal()).resolves.toMatch(/^[0-9a-f]{64}$/);
}, 20000);
