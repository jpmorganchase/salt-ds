import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export const reactVersion = /^\d+\.\d+\.\d+(?:-[\w.-]+)?$/;

export function checkInstalledReact({ react }) {
  const { version } = JSON.parse(
    readFileSync("node_modules/react/package.json", "utf8"),
  );
  assert.equal(
    version,
    react,
    `Task requires React ${react}, installed ${version}`,
  );
}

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
    typeof version === "string" && reactVersion.test(version),
    `${source} is missing a React version`,
  );
  assert.equal(
    typeof react === "number" ? Number.parseInt(version, 10) : version,
    react,
    `${source} requires React ${react}, observed ${version}`,
  );
}
