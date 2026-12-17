import { mkdirSync, readFileSync, symlinkSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";
import { unitOutcome } from "../verify/unitReplay.mjs";
import { gitFixture } from "./gitFixture.mjs";

const file = "packages/example/src/__tests__/clock.spec.ts";
const criteria = {
  task: "LOCAL-1",
  file,
  target: "Clock > adjusts",
  preserve: "Clock > preserves",
  message: "wrong offset",
};

it("replays the committed spec on the old source and the clean candidate", async ({
  onTestFinished,
}) => {
  const { cwd, commit, write, opts } = await gitFixture(onTestFinished);
  mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
  write(".gitignore", ".vitest/\n.verification/\nnode_modules/\n");
  write("vite.config.ts", readFileSync("vite.config.ts"));
  symlinkSync(
    path.resolve("node_modules"),
    path.join(cwd, "node_modules"),
    "junction",
  );
  const source = "packages/example/src/clock.ts";
  write(source, "export const offset = 0;");
  const base = await commit();
  write(source, "export const offset = 1;");
  write(
    file,
    `
import { describe, expect, it } from "vitest";
import { offset } from "../clock";
describe("Clock", () => {
  it("adjusts", () => expect(offset, "wrong offset").toBe(1));
  it("preserves", () => expect(offset).toBeGreaterThanOrEqual(0));
  it("also failed on the base", () => expect(offset).toBeTruthy());
});`,
  );
  const head = await commit();
  mkdirSync(path.join(cwd, ".verification"));
  write(".verification/task.json", JSON.stringify({ ...criteria, base }));
  const cli = fileURLToPath(
    new URL("../verify/unitReplay.mjs", import.meta.url),
  );
  const run = () =>
    execa(
      process.execPath,
      [cli, ".verification/task.json", ".verification/result"],
      opts,
    );
  await run();
  const summary = JSON.parse(
    readFileSync(path.join(cwd, ".verification/result/summary.json")),
  );
  expect(summary).toMatchObject({
    ...criteria,
    base,
    head,
    dirty: false,
    before: {
      status: "failed",
      failure: expect.stringContaining("wrong offset"),
    },
    after: { status: "passed" },
  });
  await expect(run()).rejects.toThrow(/EEXIST/);
  write(source, "changed");
  await expect(run()).rejects.toThrow(/Dirty candidate/);
}, 30000);

it("rejects a wrong assertion, a skipped control and an inconsistent process exit", () => {
  const control = {
    ancestorTitles: ["Clock"],
    title: "preserves",
    status: "passed",
    failureMessages: [],
  };
  const target = {
    ...control,
    title: "adjusts",
    status: "failed",
    failureMessages: ["AssertionError: other failure\n    at wrong offset"],
  };
  const report = {
    success: false,
    numFailedTests: 1,
    numPassedTests: 1,
    numTotalTests: 2,
    testResults: [{ name: file, assertionResults: [target, control] }],
  };
  const check = (exit = 1) =>
    unitOutcome(criteria, report, exit, path.resolve(file), true);
  expect(() => check()).toThrow(/Wrong assertion/);
  target.failureMessages = ["AssertionError: wrong offset"];
  expect(() => check(0)).toThrow(/exit/);
  control.status = "skipped";
  expect(() => check()).toThrow(/Inactive/);
});
