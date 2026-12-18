import assert from "node:assert/strict";

// Compare the browser worker's observations with the requested environment.
// Matrix jobs name a React major. A local repair uses an exact version.
export function checkRuntime(actual, { browser, react }, source) {
  assert.equal(
    actual?.browser,
    browser,
    `${source} requires ${browser}, observed ${actual?.browser ?? "no browser"}`,
  );
  const version = actual.react;
  assert.ok(
    typeof version === "string" && /^\d+\.\d+\.\d+$/.test(version),
    `${source} is missing a React version`,
  );
  assert.equal(
    typeof react === "number" ? Number.parseInt(version, 10) : version,
    react,
    `${source} requires React ${react}, observed ${version}`,
  );
}
