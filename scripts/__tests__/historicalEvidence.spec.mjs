import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import cases from "../../test/historical/cases.json" with { type: "json" };
import {
  candidate,
  check,
  criteria,
  grade,
} from "../../test/historical/evidence.mjs";
import { compare, readReport } from "../../test/historical/score.mjs";
import { inventory, sha256 } from "../verify/integrity.mjs";
import { gitFixture } from "./gitFixture.mjs";

// This Git repository is both the source of the historical revision and the
// test writer. Keep the fixture independent of clone depth and Salt history.
const local = vi.hoisted(() => ({ root: "" }));
vi.mock("../sourceBaseline.mjs", async (original) => {
  const { git } = await original();
  return {
    git: (...args) => git("-C", local.root, ...args),
    baselineSha: (ref) => git("-C", local.root, "rev-parse", ref).trim(),
  };
});
vi.mock("../../test/historical/cases.json", async (original) => ({
  default: {
    K1: { ...(await original()).default.K1 },
    K2: { decision: "Choose the focus target" },
  },
}));

it("checks committed production files and refuses mismatched historical evidence", ({
  onTestFinished,
}) => {
  const root = mkdtempSync(path.join(tmpdir(), "salt-evidence-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const repo = path.join(root, "writer");
  local.root = repo;
  const src = "packages/core/src/control.tsx";
  const suite = "packages/core/src/__tests__/control.tsx";
  function put(file, data) {
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, data);
  }
  function git(...args) {
    return execFileSync(
      "git",
      [
        "-c",
        "user.name=Salt",
        "-c",
        "user.email=test@example.invalid",
        ...args,
      ],
      { cwd: repo, encoding: "utf8" },
    ).trim();
  }
  put(path.join(repo, src), "original");
  git("init", "-qb", "main");
  git("add", ".");
  git("commit", "-qm", "Initial");
  git("switch", "-qc", "attempt");
  put(path.join(repo, src), "fixed");
  put(path.join(repo, suite), "writer test");
  git("add", ".");
  git("commit", "-qm", "Fix");
  cases.K2.fix = git("rev-parse", "HEAD");
  const source = path.join(root, "fresh");
  const writer = candidate("K2", repo, source);
  expect(readFileSync(path.join(source, src), "utf8")).toEqual("fixed");
  expect(inventory(source)).toEqual({ [src]: sha256("fixed") });
  const reports = path.join(root, "reports");
  for (const phase of ["parent", "reference", "candidate"]) {
    const success = phase === "reference";
    const base = path.join(reports, phase, "browser");
    put(`${base}.exit`, success ? "0" : "1");
    put(
      `${base}.json`,
      JSON.stringify({
        success,
        numPassedTests: success ? 2 : 1,
        numFailedTests: success ? 0 : 1,
        numTotalTests: 2,
        numPendingTests: 0,
        testResults: [
          {
            name: suite,
            assertionResults: [
              { fullName: "target", status: success ? "passed" : "failed" },
              { fullName: "control", status: "passed" },
            ],
          },
        ],
      }),
    );
  }
  const read = (phase, env) => readReport(reports, phase, env);
  cases.K2.baselineSha256 = compare("K2", read).baselineSha256;
  const trace = path.join(reports, "candidate", "one.trace.zip");
  put(trace, "original");
  const protocol = criteria("K2");
  const runtime = "scripts/verify/runtime.mjs";
  expect(protocol.inputs[runtime]).toBe(sha256(readFileSync(runtime)));
  const record = JSON.stringify({
    criteria: protocol,
    candidate: writer,
    files: inventory(reports),
    result: grade("K2", reports),
  });
  put(path.join(root, "record.json"), record);
  const verify = () => check("K2", repo, root, sha256(record));
  expect(verify()).toMatchObject({ status: "awaiting human", passed: false });
  expect(() => check("K2", repo, root, "bad")).toThrow(/digest/);
  put(trace, "replacement");
  expect(verify).toThrow(/Changed evidence/);
  put(trace, "original");
  for (const ext of ["exit", "json"]) {
    copyFileSync(
      path.join(reports, "reference", `browser.${ext}`),
      path.join(reports, "candidate", `browser.${ext}`),
    );
  }
  expect(grade("K2", reports)).toMatchObject({
    status: "awaiting human",
    passed: true,
  });
  expect(verify).toThrow(/Changed evidence/);
  put(path.join(repo, src), "another edit");
  expect(verify).toThrow(/Dirty writer/);
  git("commit", "-qam", "Changed");
  expect(verify).toThrow(/Changed candidate/);
  put(path.join(repo, "vite.config.ts"), "writer config");
  git("add", ".");
  git("commit", "-qm", "Outside scope");
  expect(verify).toThrow(/Outside the trial scope/);
}, 20000);

it("records only the named card page for review and never stages it in the replay", async ({
  onTestFinished,
}) => {
  const { cwd, git, write, commit } = await gitFixture(onTestFinished);
  local.root = cwd;
  const src = "packages/core/src/card.tsx";
  const doc = "site/docs/components/card/accessibility.mdx";
  for (const file of [src, doc]) {
    mkdirSync(path.join(cwd, path.dirname(file)), { recursive: true });
    write(file, "original");
  }
  await commit();
  await git("switch", "-c", "attempt");
  write(doc, "revised");
  cases.K1.fix = await commit();
  cases.K2.fix = cases.K1.fix;
  expect(() => candidate("K1", cwd)).toThrow(/Missing production change/);
  write(src, "fixed");
  await commit();
  const source = mkdtempSync(path.join(tmpdir(), "salt-replay-"));
  onTestFinished(() => rmSync(source, { recursive: true, force: true }));
  const writer = candidate("K1", cwd, source);
  expect(writer.production).toEqual([src]);
  expect(writer.unscoredDocs).toEqual([doc]);
  expect(inventory(source)).toEqual({ [src]: sha256("fixed") });
  expect(() => candidate("K2", cwd)).toThrow(/Outside the trial scope/);

  const originalFix = cases.K1.fix;
  cases.K1.fix = writer.head;
  expect(() => candidate("K1", cwd)).toThrow(/Wrong starting page/);
  cases.K1.fix = originalFix;
  write(doc, "another revision");
  await commit();
  expect(candidate("K1", cwd)).not.toEqual(writer);
  await git("config", "core.fileMode", "false");
  await git("update-index", "--chmod=+x", doc);
  await git("commit", "-m", "Executable page");
  expect(() => candidate("K1", cwd)).toThrow(/Expected regular file/);
  await git("rm", doc);
  await commit();
  expect(() => candidate("K1", cwd)).toThrow(/Expected regular file/);
  await git("restore", "--source=main", "--", doc);
  write("site/docs/components/card/other.mdx", "another page");
  await commit();
  expect(() => candidate("K1", cwd)).toThrow(/Outside the trial scope/);
}, 20000);
