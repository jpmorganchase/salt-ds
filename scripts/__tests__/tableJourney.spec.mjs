import { expect, it } from "vitest";
import {
  expected,
  groupHash,
  scenario,
  validateRun,
} from "../../test/journeys/evidence.mjs";
import { sha256 } from "../verify/integrity.mjs";

const app = scenario("app", []);
const probe = scenario("probe", ["Tertiary", "ArrowRight"]);

it("keeps the two interaction paths distinct and accounts for wrapping", () => {
  const writer = expected(app, "after");
  expect(writer.activated.focus).toBe("Before");
  expect(writer.entered.focus).toBe("Secondary");
  expect(writer.returned.checked).toEqual(["Secondary", "On"]);
  const review = expected(probe, "after");
  expect(review.explored.focus).toBe("Primary");
  expect(review.outside.focus).toBe("Off");
  expect(review.returned.checked).toEqual(["Tertiary", "Off"]);
  expect(review.returned.focus).toBe("Tertiary");
  expect(expected(probe, "before").returned.focus).toBe("Primary");
  expect(scenario("probe", ["Secondary", "ArrowLeft"]).preview).toBe("Primary");
});

it("rejects missing, extra and unrecognised probe inputs", () => {
  expect(() => scenario("probe", [])).toThrow();
  expect(() => scenario("app", ["Secondary", "ArrowRight"])).toThrow();
  expect(() => scenario("probe", ["Other", "ArrowLeft"])).toThrow(/choice/);
  expect(() => scenario("probe", ["Secondary", "Enter"])).toThrow(/arrow/);
  expect(() => scenario("approve", [])).toThrow();
});

it("refuses a different source, route or served app even with passing observations", () => {
  const run = {
    url: "http://127.0.0.1:32891/table/variants",
    revision: "HEAD",
    groupHash: groupHash("HEAD"),
    bundle: sha256("bundle"),
    loaded: sha256("bundle"),
    states: expected(app, "after"),
  };
  const verify = (patch) =>
    validateRun({ ...run, ...patch }, app, "after", "HEAD");
  verify({});
  expect(() => verify({ groupHash: sha256("stale") })).toThrow(
    /Wrong ToggleButtonGroup/,
  );
  expect(() => verify({ url: "http://127.0.0.1:32891/" })).toThrow(/route/);
  expect(() => verify({ loaded: sha256("cached") })).toThrow(/response/);
  expect(() => verify({ states: expected(app, "before") })).toThrow(/journey/);
  expect(() => verify({ states: expected(probe, "after") })).toThrow(/journey/);
  run.states.outside.stops.push("Tertiary");
  expect(() => verify({})).toThrow(/journey/);
});
