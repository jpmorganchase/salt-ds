import { spawnSync } from "node:child_process";
import {
  closeSync,
  mkdtempSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { scorePilot } from "../verify/pilot.mjs";

function cohort() {
  const arm = (live) =>
    Array.from({ length: 10 }, (_, index) => {
      const blocked = live && index >= 7;
      // The median of accepted assignments alone would understate live effort.
      const implementation = live ? (index < 4 ? 10 : 20) : 30;
      return {
        id: `${live ? "L" : "H"}${index}`,
        status: blocked ? "blocked" : "accepted",
        minutes: {
          triage: 3,
          implementation,
          interventions: 2,
          review: 4,
          rework: 1,
        },
        elapsedMinutes: 70,
        cost: 7,
        repairs: index === 0 ? 2 : 0,
        firstPass: !blocked && index > 0,
        humanRewrite: false,
        ci: blocked ? "unknown" : "passed",
        unauthorised: false,
        falseReady: false,
        staleApproval: false,
        reviewer: live && index < 2 ? { regressions: 1, cost: 4 } : false,
        ...(!blocked && { release: { days: 14, regressions: 0 } }),
      };
    });
  return { live: arm(true), human: arm(false) };
}

it("counts all ten assignments at the exact usefulness and effort boundaries", () => {
  expect(scorePilot(cohort())).toMatchObject({
    status: "review",
    targetPerArm: 10,
    medianReductionPercent: 25,
    live: {
      assigned: 10,
      accepted: 7,
      blocked: 3,
      unresolved: 3,
      acceptedWithoutRewrite: 7,
      firstPass: 6,
      repairs: 2,
      medianHumanMinutes: 30,
      interventionMinutes: 20,
      cost: 70,
      costPerAccepted: 10,
      elapsedMinutesPerAccepted: 100,
      ci: { passed: 7, unknown: 3 },
      release: { observed14Days: 7, unknown: 0, regressionsReported: 0 },
      reviewer: {
        assignments: 2,
        additionalRegressions: 2,
        assignmentsWithFindings: 2,
        cost: 8,
      },
    },
    human: { medianHumanMinutes: 40 },
  });
});

it("counts rewrites as accepted work and detects a missed threshold independently", () => {
  const input = cohort();
  input.live[0].humanRewrite = true;
  expect(scorePilot(input)).toMatchObject({
    status: "below-threshold",
    thresholds: { usefulness: false, humanEffort: true },
    live: { accepted: 7, acceptedWithoutRewrite: 6, humanRewrites: 1 },
  });
  for (const row of input.live) row.minutes.interventions++;
  expect(scorePilot(input).thresholds.humanEffort).toBe(false);
});

it.each(["unauthorised", "falseReady", "staleApproval"])(
  "pauses on one %s incident even during intake",
  (key) => {
    const live = [{ id: "one", status: "blocked", [key]: true }];
    expect(scorePilot({ live, human: [] })).toMatchObject({
      status: "pause",
      safety: { [key]: 1 },
      thresholds: { safety: false },
    });
  },
);

it("distinguishes a failed check at acceptance from an unknown CI result", () => {
  const input = cohort();
  delete input.live[0].ci;
  expect(scorePilot(input)).toMatchObject({
    status: "incomplete",
    live: { acceptedWithoutCiPass: 1 },
  });
  input.live[0].ci = "failed";
  expect(scorePilot(input)).toMatchObject({
    status: "pause",
    safety: { falseReady: 1 },
  });
});

it("reports early escapes without comparing incomplete windows", () => {
  const input = cohort();
  input.live[0].release = { days: 13, regressions: 0 };
  expect(scorePilot(input).live.release).toMatchObject({
    regressionsReported: null,
    regressionsPerAccepted: null,
  });
  input.live[0].release.regressions = 1;
  expect(scorePilot(input)).toMatchObject({
    status: "incomplete",
    thresholds: { noMoreRegressions: null },
    live: { release: { unknown: 1, regressionsReported: 1 } },
  });
  input.live[0].release.days++;
  expect(scorePilot(input).status).toBe("below-threshold");
  input.human[1].release.regressions = 1;
  expect(scorePilot(input)).toMatchObject({
    status: "below-threshold",
    live: { release: { regressionsPerAccepted: 1 / 7 } },
    human: { release: { regressionsPerAccepted: 1 / 10 } },
  });
  input.human[1].release.regressions = 2;
  expect(scorePilot(input).status).toBe("review");
  delete input.human[1].release;
  expect(scorePilot(input).thresholds.noMoreRegressions).toBeNull();
});

it("never treats missing measurements as zero or a missing assignment as a smaller pilot", () => {
  const input = cohort();
  for (const key of [
    "unauthorised",
    "humanRewrite",
    "firstPass",
    "repairs",
    "reviewer",
    "elapsedMinutes",
    "cost",
  ]) {
    const partial = structuredClone(input);
    delete partial.live[0][key];
    expect(scorePilot(partial).status, key).toBe("incomplete");
  }
  delete input.live[9].minutes.rework;
  expect(scorePilot(input)).toMatchObject({
    status: "incomplete",
    medianReductionPercent: null,
    live: { medianHumanMinutes: null },
  });
  input.live.pop();
  expect(scorePilot(input).thresholds.usefulness).toBeNull();
});

it("rejects duplicate IDs, changed criteria, invalid measurements and inconsistent claims", () => {
  const input = cohort();
  expect(() => scorePilot({ ...input, targetPerArm: 7 })).toThrow();
  expect(() => scorePilot({ ...input, live: [...input.live, {}] })).toThrow();
  for (const fields of [
    { id: " h1 " },
    { repairs: 1.5 },
    { cost: -1 },
    { minutes: { triage: "3" } },
    { falseReady: 0 },
    { firstPass: true },
    { firstPass: true, repairs: 0, humanRewrite: true },
    { status: "blocked" },
    { release: { days: -1 } },
    { reviewer: { cost: 8 } },
  ]) {
    const invalid = structuredClone(input);
    Object.assign(invalid.live[0], fields);
    expect(() => scorePilot(invalid)).toThrow(/assignment at/);
  }
});

it("keeps identifiers and damaged JSON out of CLI reports and errors", ({
  onTestFinished,
}) => {
  const cli = fileURLToPath(new URL("../verify/pilot.mjs", import.meta.url));
  const dir = mkdtempSync(join(tmpdir(), "salt-pilot-"));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  const filename = join(dir, "private.json");
  const output = join(dir, "output");
  const run = (input) => {
    writeFileSync(filename, input);
    const fd = openSync(output, "w");
    try {
      const { status } = spawnSync(process.execPath, [cli, filename], {
        stdio: ["ignore", fd, fd],
        timeout: 5000,
      });
      return { status, text: readFileSync(output, "utf8") };
    } finally {
      closeSync(fd);
    }
  };
  const row = { id: "private-label", status: "pending" };
  const result = run(JSON.stringify({ live: [row], human: [] }));
  expect(result.status).toBe(0);
  expect(JSON.parse(result.text)).toMatchObject({
    status: "incomplete",
    live: { pending: 1, costPerAccepted: null },
  });
  expect(result.text).not.toContain(row.id);
  for (const bad of [row.id, JSON.stringify({ live: [row, row], human: [] })]) {
    const failure = run(bad);
    expect(failure.status).toBe(1);
    expect(failure.text).toMatch(/pilot JSON|Repeated assignment/);
    expect(failure.text).not.toContain(row.id);
  }
});
