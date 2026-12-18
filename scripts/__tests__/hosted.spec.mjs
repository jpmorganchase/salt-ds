import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { assignment } from "../verify/hosted.mjs";
import { artifactPath, rebaseSuite } from "../verify/hostedEvidence.mjs";
import { sha256 } from "../verify/integrity.mjs";

it("pins the public assignment bytes and browser before running tests", () => {
  const file = "test/tasks/rating-webkit.json";
  const digest = sha256(readFileSync(file));
  expect(assignment("rating-webkit", digest, "webkit")).toMatchObject({
    criteriaFile: file,
    criteria: { task: "7126", environment: { browser: "webkit" } },
  });
  expect(() => assignment("rating-webkit", "0".repeat(64), "webkit")).toThrow(
    /digest/,
  );
  expect(() => assignment("rating-webkit", digest, "chromium")).toThrow(
    /browser/,
  );
  expect(() => assignment("../rating-webkit", digest, "webkit")).toThrow(
    /assignment name/,
  );
});

it("rejects evidence outside the hosted run and suites outside the exact checkout", () => {
  for (const file of [
    "../run",
    ".verification/run-1/../../other",
    ".vitest/r-2/..\\other",
    "package.json",
  ])
    expect(() => artifactPath(file)).toThrow();
  for (const name of [
    "/checkout2/test.tsx",
    "/checkout/sub/../test.tsx",
    "test.tsx",
  ])
    expect(() => rebaseSuite({ name }, "/checkout")).toThrow();
});
