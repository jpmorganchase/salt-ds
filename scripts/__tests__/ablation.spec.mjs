import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it, vi } from "vitest";
import {
  collect,
  component,
  prepare,
  readJSON,
  summarize,
  writeJSON,
} from "../../test/ablation/plan.mjs";
import { check, evaluate } from "../../test/ablation/run.mjs";
import { sha256 } from "../verify/integrity.mjs";

// Keep CI independent of history depth, installed browsers and model access.
// Exercise the real packet validation, report comparison and evidence checker.
vi.mock("../sourceBaseline.mjs", () => ({
  baselineSha: () => "parent",
  git: (_, file) =>
    file.endsWith("accessibility.mdx")
      ? "Best practices\n## Keyboard interactions\nFocus the selection"
      : file.endsWith("usage.mdx")
        ? "Usage"
        : "original",
}));
vi.mock("../../test/historical/cases.json", async () => {
  const { sha256 } = await import("../verify/integrity.mjs");
  return {
    default: {
      S2b: {
        fix: "reference",
        task: "Repair focus",
        baselineSha256: sha256(
          JSON.stringify([
            "browser",
            [
              ["fixture > control", "passed"],
              ["fixture > target", "failed"],
            ],
          ]),
        ),
      },
    },
  };
});
vi.mock("../../test/historical/snapshot.mjs", () => ({
  harness: "harness",
  snapshot(source, _, revision) {
    mkdirSync(path.dirname(path.join(source, component)), { recursive: true });
    writeFileSync(
      path.join(source, component),
      revision === "reference" ? "fixed" : "original",
    );
  },
}));
vi.mock("../../test/historical/replay.mjs", () => ({
  replay(_, { source, output }) {
    const value = readFileSync(path.join(source, component), "utf8");
    const success = value === "fixed";
    const assertionResults = ["control", "target"].map((fullName) => ({
      fullName,
      status: (
        fullName === "control"
          ? value === "broken"
          : value === "original"
      )
        ? "failed"
        : "passed",
    }));
    writeJSON(path.join(output, "browser.json"), {
      success,
      numTotalTests: 2,
      numFailedTests: success ? 0 : 1,
      numPassedTests: success ? 2 : 1,
      numPendingTests: 0,
      testResults: [{ name: "fixture", assertionResults }],
    });
    writeFileSync(path.join(output, "browser.exit"), success ? "0" : "1");
    writeFileSync(path.join(output, "test.trace.zip"), "trace");
    return { fixture: "unchanged" };
  },
}));

function setup(onTestFinished) {
  const root = mkdtempSync(path.join(tmpdir(), "salt-ablation-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, "trial");
  const digest = prepare(dir);
  const plan = readJSON(path.join(dir, "plan.json"));
  const slots = Object.keys(plan.slots);
  const file = (slot, name = path.basename(component)) =>
    path.join(dir, "packets", slot, name);
  const audit = Object.fromEntries(slots.map((s) => [s, "clean"]));
  return { dir, digest, plan, slots, file, audit };
}

it("balances each block, hides evaluation inputs and rejects leaks or changed context before replay", ({
  onTestFinished,
}) => {
  const { dir, digest, plan, slots, file, audit } = setup(onTestFinished);
  expect(slots).toHaveLength(9);
  for (const start of [0, 3, 6]) {
    expect(
      Object.values(plan.slots)
        .slice(start, start + 3)
        .sort(),
    ).toEqual(["brief", "full", "keyboard"]);
  }
  for (const slot of slots) {
    const prompt = readFileSync(file(slot, "TASK.md"), "utf8");
    expect(prompt).toContain("Repair focus");
    expect(prompt).not.toMatch(/reference|S2b|fixture/);
    expect(prompt.includes("Focus the selection")).toBe(
      plan.slots[slot] !== "brief",
    );
    expect(prompt.includes("Usage")).toBe(plan.slots[slot] === "full");
  }
  expect(() => prepare(dir)).toThrow();
  const auditFile = path.join(dir, "audit.json");
  expect(Object.values(readJSON(auditFile))).toEqual(Array(9).fill("pending"));
  expect(() => collect(dir, digest)).toThrow(/compromised/);
  writeFileSync(auditFile, JSON.stringify({ ...audit, "01": "leak" }));
  expect(() => evaluate(dir, digest)).toThrow(/compromised/);
  writeFileSync(auditFile, JSON.stringify(audit));
  expect(() => collect(dir, "0".repeat(64))).toThrow(/digest/);
  writeFileSync(file("01", "TASK.md"), "changed");
  expect(() => evaluate(dir, digest)).toThrow(/Changed packet/);
});

it("regrades every submitted source and binds raw reports, traces and the scorecard to the retained digests", ({
  onTestFinished,
}) => {
  const { dir, digest, plan, slots, file, audit } = setup(onTestFinished);
  writeFileSync(path.join(dir, "audit.json"), JSON.stringify(audit));
  const replacements = {
    brief: ["original", "original", "fixed"],
    keyboard: ["original", "fixed", "fixed"],
    full: ["broken", "fixed", "fixed"],
  };
  for (const slot of slots)
    writeFileSync(file(slot), replacements[plan.slots[slot]].pop());
  const receipt = evaluate(dir, digest);
  expect(receipt.recommendation).toBe("keyboard");
  expect(
    receipt.results.map(({ perfect, regressions }) => [perfect, regressions]),
  ).toEqual([
    [1, 0],
    [2, 0],
    [2, 1],
  ]);
  expect(check(dir, digest, receipt.digest)).toEqual(receipt);
  expect(() => evaluate(dir, digest)).toThrow(/EEXIST/);
  expect(() => check(dir, digest, sha256("other"))).toThrow(/digest/);
  const verify = () => check(dir, digest, receipt.digest);
  writeFileSync(file("01"), "changed");
  expect(verify).toThrow(/Changed trial evidence/);
  writeFileSync(file("01"), "fixed");
  const trace = path.join(dir, "reports/01/test.trace.zip");
  writeFileSync(trace, "different");
  expect(verify).toThrow(/Changed trial evidence/);
  writeFileSync(trace, "trace");
  expect(verify()).toEqual(receipt);
  writeFileSync(path.join(dir, "reports/01/browser.exit"), "1");
  expect(verify).toThrow(/exit disagrees/);
});

it("rejects a linked submission before following it", ({ onTestFinished }) => {
  const { dir, digest, file, audit } = setup(onTestFinished);
  writeFileSync(path.join(dir, "audit.json"), JSON.stringify(audit));
  rmSync(file("01"));
  symlinkSync("missing.tsx", file("01"));
  expect(() => collect(dir, digest)).toThrow(/regular file/);
});

it("prefers more perfect runs, breaks ties by bytes and abstains when no condition qualifies", ({
  onTestFinished,
}) => {
  const { plan, slots } = setup(onTestFinished);
  const outcomes = {};
  expect(() => summarize(plan, outcomes)).toThrow(/Incomplete/);
  for (const slot of slots) outcomes[slot] = { passed: false, regressions: [] };
  const best = () => summarize(plan, outcomes).recommendation;
  expect(best()).toBe("inconclusive");
  for (const slot of slots.slice(0, 6)) outcomes[slot].passed = true;
  expect(best()).toBe("brief");
  const full = slots.slice(6).find((slot) => plan.slots[slot] === "full");
  outcomes[full].passed = true;
  expect(best()).toBe("full");
});
