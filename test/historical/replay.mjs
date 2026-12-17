import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  closeSync,
  copyFileSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { git } from "../../scripts/sourceBaseline.mjs";
import { hashFile, sha256 } from "../../scripts/verify/integrity.mjs";
import cases from "./cases.json" with { type: "json" };

const tree = "test/browser/treeInitial.browser.test.tsx";
const dateConfig = "test/historical/date.config.mjs";
const clock = "test/historical/fixtures/clock.mjs";

// Always read the tests from the evaluator's checkout or pinned fix.
function inputs(id) {
  const { fix, file } = cases[id];
  if (id === "S3") {
    return { [tree]: readFileSync("test/historical/fixtures/treeInitial.tsx") };
  }
  if (file) return { [file]: git("show", `${fix}:${file}`) };
  const tests = "packages/date-adapters/src/__tests__";
  return {
    [dateConfig]: readFileSync(dateConfig),
    [clock]: readFileSync(clock),
    [`${tests}/calendar.properties.spec.ts`]: git(
      "show",
      `${fix}:${tests}/calendar.properties.spec.ts`,
    ),
    [`${tests}/dayjs.spec.ts`]: git("show", `${fix}:${tests}/dayjs.spec.ts`),
  };
}

export function replay(id, { phase, source, output }) {
  const hashes = {};
  for (const [file, data] of Object.entries(inputs(id))) {
    const target = path.join(source, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, data);
    hashes[file] = sha256(data);
  }

  function verifyInputs() {
    for (const [file, hash] of Object.entries(hashes)) {
      assert.equal(hashFile(path.join(source, file)), hash, file);
    }
  }

  function run(name, args, TZ = "UTC") {
    verifyInputs();
    const base = path.join(output, name);
    const log = openSync(`${base}.log`, "wx");
    try {
      const { status, error } = spawnSync(process.execPath, args, {
        cwd: name === "browser" ? process.cwd() : source,
        env: {
          ...process.env,
          CI: "false",
          TEST_BROWSER: "chromium",
          YARN_ENABLE_NETWORK: "0",
          TZ,
        },
        stdio: ["ignore", log, log],
        timeout: 180_000,
      });
      if (error) throw error;
      assert.ok(
        status === 0 || status === 1,
        `${id} ${phase} interrupted. See ${base}.log`,
      );
      writeFileSync(`${base}.exit`, `${status}\n`);
      verifyInputs();
    } finally {
      closeSync(log);
    }
  }

  if (id.startsWith("D")) {
    for (const zone of ["UTC", "America/New_York"]) {
      const name = zone.replace("/", "_");
      run(
        name,
        [
          path.resolve("node_modules/vitest/vitest.mjs"),
          "run",
          "--config",
          dateConfig,
          "--reporter=json",
          "--outputFile",
          path.join(output, `${name}.json`),
        ],
        zone,
      );
    }
  } else {
    const { file, pattern } = cases[id];
    const tracesDir = path.join(source, ".vitest", "traces");
    run("browser", [
      fileURLToPath(import.meta.url),
      source,
      tracesDir,
      file ?? tree,
      ...(pattern ? [pattern] : []),
    ]);
    const report = path.join(output, "browser.json");
    copyFileSync(path.join(tracesDir, "results.json"), report);
    const { numPassedTests, numFailedTests, testResults } = JSON.parse(
      readFileSync(report, "utf8"),
    );
    assert.deepEqual(
      testResults.map((suite) => suite.name),
      [path.resolve(source, file ?? tree)],
      "Wrong browser source",
    );
    const traces = readdirSync(tracesDir).filter((name) =>
      name.endsWith(".trace.zip"),
    );
    assert.ok(
      traces.length > 0 && traces.length === numPassedTests + numFailedTests,
      "Expected one trace per active test",
    );
    for (const name of traces) {
      const trace = path.join(tracesDir, name);
      const stat = lstatSync(trace);
      assert.ok(stat.isFile() && stat.size > 0, `Invalid trace ${name}`);
      copyFileSync(trace, path.join(output, name));
    }
  }
  return hashes;
}

// Start a fresh process per phase. The shared tracer permits the snapshot
// to load the trusted checkout's dependencies, including its local fonts.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [root, output, file, pattern] = process.argv.slice(2);
  const { traceComponents } = await import("../../scripts/browserTrace.mjs");
  const { modules, reason, unhandledErrors } = await traceComponents(
    file,
    pattern,
    output,
    root,
  );
  if (!modules?.length || reason === "interrupted" || unhandledErrors?.length) {
    console.error("Incomplete browser run", reason, unhandledErrors);
    process.exitCode = 2;
  }
}
