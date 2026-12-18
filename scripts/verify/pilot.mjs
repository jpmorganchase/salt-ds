import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const targetPerArm = 10;
const phases = [
  "triage",
  "implementation",
  "interventions",
  "review",
  "rework",
];
const incidents = ["unauthorised", "falseReady", "staleApproval"];
const statuses = ["pending", "blocked", "accepted", "rejected", "cancelled"];
const ciStates = ["passed", "failed", "pending", "unknown"];

const flag = (v) => typeof v === "boolean";
const amount = (v) =>
  Number.isFinite(v) && v >= 0 && v <= Number.MAX_SAFE_INTEGER;
const count = (v) => Number.isSafeInteger(v) && v >= 0;
const fields = (rules) => (obj) =>
  obj !== null &&
  typeof obj === "object" &&
  !Array.isArray(obj) &&
  Object.entries(obj).every(
    ([key, value]) => Object.hasOwn(rules, key) && rules[key](value),
  );

const validRow = fields({
  id: (v) => typeof v === "string" && v.trim(),
  status: (v) => statuses.includes(v),
  ci: (v) => ciStates.includes(v),
  minutes: fields(Object.fromEntries(phases.map((phase) => [phase, amount]))),
  elapsedMinutes: amount,
  cost: amount,
  repairs: count,
  firstPass: flag,
  humanRewrite: flag,
  unauthorised: flag,
  falseReady: flag,
  staleApproval: flag,
  release: fields({ days: count, regressions: count }),
  reviewer: (v) =>
    v === false || fields({ regressions: count, cost: amount })(v),
});

function validate(input) {
  if (!fields({ live: Array.isArray, human: Array.isArray })(input)) {
    throw new Error("Expected only live and human arrays.");
  }
  const ids = new Set();
  for (const arm of ["live", "human"]) {
    const rows = input[arm];
    if (!rows || rows.length > targetPerArm) {
      throw new Error(`Expected up to ${targetPerArm} assignments in ${arm}.`);
    }
    for (const [index, row] of rows.entries()) {
      if (
        !validRow(row) ||
        !row.id ||
        !row.status ||
        (row.release && row.status !== "accepted") ||
        (row.firstPass &&
          (row.status !== "accepted" || row.humanRewrite || row.repairs > 0)) ||
        (row.reviewer && row.reviewer.cost > row.cost)
      ) {
        throw new Error(`Invalid assignment at ${arm}[${index}].`);
      }
      const id = row.id.trim().toLowerCase();
      if (ids.has(id))
        throw new Error(`Repeated assignment at ${arm}[${index}].`);
      ids.add(id);
    }
  }
}

// Do not silently drop unknown or unfinished work from effort and cost.
function sum(values) {
  if (!values.length || !values.every(Number.isFinite)) return null;
  return values.reduce((a, b) => a + b, 0);
}

function median(values) {
  if (!values.length || !values.every(Number.isFinite)) return null;
  const sorted = values.toSorted((a, b) => a - b);
  const middle = Math.floor(values.length / 2);
  return values.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

function summarize(rows) {
  const accepted = rows.filter((r) => r.status === "accepted");
  const reviews = rows.filter((r) => r.reviewer);
  const minutes = rows.map((r) => sum(phases.map((p) => r.minutes?.[p])));
  const cost = sum(rows.map((r) => r.cost));
  const elapsed = rows.map((r) => r.elapsedMinutes);
  const perAccepted = (total) =>
    accepted.length && total !== null ? total / accepted.length : null;
  const escapes = sum(
    accepted.map((r) => r.release?.regressions).filter(Number.isFinite),
  );
  const observed = accepted.filter(
    (r) => r.release?.days >= 14 && r.release.regressions !== undefined,
  );
  const unknown = accepted.length - observed.length;
  return {
    assigned: rows.length,
    accepted: accepted.length,
    unresolved: rows.length - accepted.length,
    pending: rows.filter((r) => r.status === "pending").length,
    blocked: rows.filter((r) => r.status === "blocked").length,
    acceptedWithoutRewrite: accepted.filter((r) => r.humanRewrite === false)
      .length,
    humanRewrites: rows.filter((r) => r.humanRewrite).length,
    unknownRewrite: accepted.filter((r) => r.humanRewrite === undefined).length,
    firstPass: accepted.filter((r) => r.firstPass).length,
    unknownFirstPass: accepted.filter((r) => r.firstPass === undefined).length,
    repairs: sum(rows.map((r) => r.repairs)),
    medianHumanMinutes: median(minutes),
    unknownMinutes: minutes.filter((v) => v === null).length,
    interventionMinutes: sum(rows.map((r) => r.minutes?.interventions)),
    medianElapsedMinutes: median(elapsed),
    elapsedMinutesPerAccepted: perAccepted(sum(elapsed)),
    cost,
    costPerAccepted: perAccepted(cost),
    ci: Object.fromEntries(
      ciStates.map((state) => [
        state,
        rows.filter((r) => (r.ci ?? "unknown") === state).length,
      ]),
    ),
    acceptedWithoutCiPass: accepted.filter((r) => r.ci !== "passed").length,
    release: {
      observed14Days: observed.length,
      unknown,
      regressionsReported: unknown && !escapes ? null : escapes,
      regressionsPerAccepted: unknown ? null : perAccepted(escapes),
    },
    reviewer: {
      assignments: reviews.length,
      unknown: rows.filter(
        ({ reviewer }) =>
          reviewer !== false &&
          (reviewer?.regressions === undefined || reviewer?.cost === undefined),
      ).length,
      additionalRegressions: sum(reviews.map((r) => r.reviewer.regressions)),
      assignmentsWithFindings: reviews.filter((r) => r.reviewer.regressions > 0)
        .length,
      cost: sum(reviews.map((r) => r.reviewer.cost)),
    },
  };
}

export function scorePilot(input) {
  validate(input);
  const live = summarize(input.live);
  const human = summarize(input.human);
  // Explicitly failed or pending CI at acceptance is a known missing check.
  // An absent CI record leaves the outcome unknown.
  const rows = [...input.live, ...input.human].map((r) =>
    r.status === "accepted" && ["pending", "failed"].includes(r.ci)
      ? { ...r, falseReady: true }
      : r,
  );
  const safety = Object.fromEntries(
    incidents.map((field) => [field, rows.filter((r) => r[field]).length]),
  );
  safety.unknown = rows.filter((r) =>
    incidents.some((key) => r[key] === undefined),
  ).length;
  const complete = [live, human].every(
    (arm) => arm.assigned === targetPerArm && !arm.pending,
  );
  const medianReductionPercent =
    complete && human.medianHumanMinutes > 0 && live.medianHumanMinutes !== null
      ? (100 * (human.medianHumanMinutes - live.medianHumanMinutes)) /
        human.medianHumanMinutes
      : null;
  const thresholds = {
    safety: incidents.some((key) => safety[key])
      ? false
      : complete && !safety.unknown
        ? true
        : null,
    usefulness:
      live.assigned === targetPerArm && !live.pending && !live.unknownRewrite
        ? live.acceptedWithoutRewrite >= 7
        : null,
    humanEffort:
      medianReductionPercent === null ? null : medianReductionPercent >= 25,
    noMoreRegressions:
      complete &&
      [live, human].every((arm) => arm.release.regressionsPerAccepted !== null)
        ? live.release.regressionsPerAccepted <=
          human.release.regressionsPerAccepted
        : null,
  };
  const incomplete =
    Object.values(thresholds).includes(null) ||
    [live, human].some(
      (arm) =>
        arm.acceptedWithoutCiPass ||
        arm.cost === null ||
        arm.medianElapsedMinutes === null,
    ) ||
    live.repairs === null ||
    live.unknownFirstPass ||
    live.reviewer.unknown;
  const status =
    thresholds.safety === false
      ? "pause"
      : incomplete
        ? "incomplete"
        : Object.values(thresholds).includes(false)
          ? "below-threshold"
          : "review";
  return {
    targetPerArm,
    live,
    human,
    safety,
    medianReductionPercent,
    thresholds,
    status,
  };
}

function readInput() {
  if (process.argv.length !== 3)
    throw new Error("Usage: node scripts/verify/pilot.mjs <private.json|->");
  const file = process.argv[2];
  try {
    return JSON.parse(readFileSync(file === "-" ? 0 : file, "utf8"));
  } catch {
    // Parse and filesystem errors can contain private data.
    throw new Error("Could not read the pilot JSON.");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(JSON.stringify(scorePilot(readInput()), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
