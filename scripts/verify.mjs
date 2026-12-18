import { spawnSync } from "node:child_process";
import {
  appendFileSync,
  closeSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { parseArgs } from "node:util";
import { assertSameCandidate, candidateState } from "./sourceBaseline.mjs";
import { validateCriteria, verifyAssignedTests } from "./verify/criteria.mjs";
import { diagnose } from "./verify/doctor.mjs";
import { recordRun } from "./verify/feedback.mjs";
import {
  browserRuns,
  changes,
  plan,
  sourcePackages,
  verifyBrowserResults,
} from "./verify/plan.mjs";
import { verificationReview } from "./verify/review.mjs";
import { checkInstalledReact } from "./verify/runtime.mjs";

const { values } = parseArgs({
  options: {
    base: { type: "string" },
    task: { type: "string" },
    criteria: { type: "string" },
    plan: { type: "boolean" },
    full: { type: "boolean" },
    unit: { type: "boolean" },
  },
});
let criteria;
if (values.criteria !== undefined) {
  if (values.unit || values.base !== undefined || values.task !== undefined)
    throw new Error("Use --criteria alone or with --plan or --full.");
  criteria = JSON.parse(readFileSync(values.criteria, "utf8"));
  validateCriteria(criteria);
  if (!criteria.environment)
    throw new Error("Supply environment requirements with --criteria.");
  values.task = criteria.task;
  values.base = criteria.base;
  process.env.TEST_BROWSER = criteria.environment.browser;
}
const environment = criteria?.environment;
if (values.full && values.unit)
  throw new Error("Choose either --unit or --full.");
if (values.task !== undefined && !values.task.trim())
  throw new Error("Supply a nonempty task ID.");
const started = Date.now();
const report = {
  version: 1,
  task: values.task?.trim() ?? null,
  startedAt: new Date(started).toISOString(),
  scope: values.unit ? "unit" : "local",
  checks: [],
};
const root = ".verification";
mkdirSync(root, { recursive: true });
const dir = values.plan ? null : mkdtempSync(path.join(root, "run-"));
const json = (data) => `${JSON.stringify(data, null, 2)}\n`;
const yarn = `.yarn/releases/${JSON.parse(readFileSync("package.json", "utf8")).packageManager.replace("@", "-")}.cjs`;

async function check(id, run, skip) {
  const check = { id, status: "skip", durationMs: 0 };
  report.checks.push(check);
  if (skip) {
    check.reason = skip;
    return false;
  }
  const start = Date.now();
  check.log = path.join(dir, `${id}.log`);
  console.log(`Running ${id}  ${check.log}`);
  const log = (text) => appendFileSync(check.log, `${text}\n`);
  const command = (args, env = {}) => {
    log(`yarn ${args.join(" ")}`);
    const output = openSync(check.log, "a");
    try {
      const result = spawnSync(process.execPath, [yarn, ...args], {
        stdio: ["ignore", output, output],
        env: { ...process.env, YARN_ENABLE_NETWORK: "0", ...env },
      });
      if (result.error) throw result.error;
      if (result.status !== 0)
        throw new Error(
          `${args[0]} failed (${result.signal ?? result.status})`,
        );
    } finally {
      closeSync(output);
    }
  };
  try {
    await run(command, log);
    check.status = "pass";
  } catch (error) {
    check.status = "fail";
    log(error.message);
    console.error(readFileSync(check.log, "utf8").slice(-3000));
  }
  check.durationMs = Date.now() - start;
  console.log(`[${check.status}] ${id}  ${check.durationMs}ms`);
  return check.status === "pass";
}

// Build the checked-in icons and countries without running the generators,
// which delete and recreate tracked files in both workspaces.
function build(command) {
  const foreach = ["workspaces", "foreach", "-Apt", "-j", "2"];
  const first = ["@salt-ds/styles", "@salt-ds/window"];
  command([
    ...foreach,
    ...first.flatMap((name) => ["--include", name]),
    "run",
    "build",
  ]);
  command([
    "workspace",
    "@salt-ds/icons",
    "exec",
    "node",
    "../../scripts/build.mjs",
  ]);
  const exclude = [
    ...first,
    "@salt-ds/icons",
    "@salt-ds/countries",
    "@salt-ds/site",
    "@salt-ds/root",
  ];
  command([
    ...foreach,
    ...exclude.flatMap((name) => ["--exclude", name]),
    "run",
    "build",
  ]);
  command([
    "workspace",
    "@salt-ds/countries",
    "exec",
    "node",
    "./scripts/build.mjs",
  ]);
  command(["bundle:css"]);
}

async function verify() {
  Object.assign(report, changes(values.base));
  report.verificationReview = verificationReview(report);
  // The unit gate never runs browser suites, so skip the TypeScript import
  // analysis that only selects them.
  const selection = values.unit
    ? {
        packages: sourcePackages(report.changedFiles),
        compatibility: false,
        browser: "skip",
        reason: "Unit gate",
      }
    : await plan(report, values.full);
  report.selection = selection;
  if (environment) {
    if (report.base !== values.base || selection.browser === "skip")
      throw new Error(
        "Expected a browser change with the exact assignment base.",
      );
    report.runtime = { browser: environment.browser, react: environment.react };
  }
  if (values.plan) {
    console.log(json(report));
    return;
  }
  const browser = !values.unit && selection.browser !== "skip";
  const ready = await check("environment", async (_, log) => {
    if (environment) checkInstalledReact(environment);
    report.environment = await diagnose({ browser });
    log(json(report.environment));
    if (report.environment.some((item) => item.status === "fail"))
      throw new Error("Environment check failed.");
  });
  if (!ready) return;

  await check("changesets", async (_, log) => {
    const { checkChangesets } = await import("./verify/changesets.mjs");
    log(json(await checkChangesets(selection.packages, report.changedFiles)));
  });

  await check("icons", (run) =>
    run(["node", "packages/icons/scripts/generateIcons.mjs", "--check"]),
  );

  if (!values.unit) {
    await check("biome", (run) => run(["biome", "ci"]));
    await check("prettier", (run) => run(["prettier:ci"]));
    await check("stylelint", (run) => run(["lint:style"]));
    await check("jsdoc", (run) => run(["lint:jsdoc"]));
    await check("types", (run) => run(["typecheck"]));
    await check("react19", (run) => run(["typecheck:react19"]));
  }
  await check("unit", (run) => run(["vitest", "run", "--maxWorkers=2"]));
  for (const [id, TZ] of [
    ["calendar", "America/New_York"],
    ["calendar-london", "Europe/London"],
  ]) {
    await check(id, (run, log) => {
      log(`TZ=${TZ}`);
      run(
        [
          "vitest",
          "run",
          "--maxWorkers=2",
          "calendar.properties.spec.ts",
          "dayjs.spec.ts",
        ],
        { TZ },
      );
    });
  }
  if (values.unit) return;

  const { isCI } = await import("ci-info");
  const skip =
    !selection.compatibility && !(isCI && browser) && "No package build needed";
  const built = await check("build", build, skip);
  await check(
    "consumer",
    (run) => run(["typecheck:consumer"]),
    skip || (!built && "Build failed"),
  );
  await check(
    "browser",
    (run) => {
      const runs = browserRuns(selection);
      report.browserReports = runs.map((_, i) =>
        path.join(
          dir,
          runs.length === 1 ? "browser.json" : `browser-${i + 1}.json`,
        ),
      );
      // Playwright leaves its unpacked recordings beside the retained archives,
      // even for passing tests. This directory belongs only to the current run.
      const traces = path.resolve(dir, "traces");
      mkdirSync(traces);
      // Run every shard before failing so one attempt reports all failures.
      const failures = [];
      try {
        for (const [i, args] of runs.entries()) {
          try {
            run(
              [
                "test:components",
                "--maxWorkers=2",
                "--reporter=default",
                "--reporter=json",
                `--outputFile.json=${report.browserReports[i]}`,
                ...args,
              ],
              { SALT_VERIFY_TRACES: traces },
            );
          } catch (error) {
            failures.push(
              `${args[0]?.startsWith("--shard") ? args[0] : "browser"}: ${error.message}`,
            );
          }
        }
      } finally {
        for (const file of readdirSync(traces)) {
          if (!file.endsWith(".trace.zip"))
            rmSync(path.join(traces, file), { recursive: true, force: true });
        }
        report.browserReports = report.browserReports.filter((file) =>
          existsSync(file),
        );
      }
      if (failures.length) throw new Error(failures.join("\n"));
      const { version } = createRequire(import.meta.url)("react/package.json");
      const results = report.browserReports.map((file) =>
        JSON.parse(readFileSync(file, "utf8")),
      );
      if (criteria) verifyAssignedTests(criteria, selection.files, results);
      verifyBrowserResults(results, selection.files, {
        react: Number.parseInt(version, 10),
        runtime: {
          browser: process.env.TEST_BROWSER ?? "chromium",
          react: version,
        },
      });
    },
    !browser ? selection.reason : isCI && !built && "Build failed",
  );
}

try {
  await verify();
  if (dir) {
    await check("candidate", (_, log) => {
      const before = { head: report.head, dirty: report.dirty };
      const after = candidateState();
      log(json({ before, after }));
      report.dirty ||= after.dirty;
      assertSameCandidate(before, after);
    });
  }
} catch (error) {
  report.error = error.message;
  console.error(error.message);
  process.exitCode = 1;
} finally {
  if (dir) {
    report.durationMs = Date.now() - started;
    report.status =
      report.error || report.checks.some((item) => item.status === "fail")
        ? "fail"
        : "pass";
    if (report.status === "fail") process.exitCode = 1;
    writeFileSync(path.join(dir, "report.json"), json(report));
    writeFileSync(path.join(root, "report.json"), json(report));
    recordRun({ ...report, task: values.task }, root);
    console.log(`[${report.status}] ${dir}/report.json`);
  }
}
