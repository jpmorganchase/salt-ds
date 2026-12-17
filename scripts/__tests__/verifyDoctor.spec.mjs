import {
  mkdirSync,
  mkdtempSync,
  rmSync,
  utimesSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { diagnose } from "../verify/doctor.mjs";

let root;

function write(name, contents = "") {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, contents);
  return file;
}

beforeEach(() => {
  vi.stubEnv("npm_config_user_agent", undefined);
  root = mkdtempSync(path.join(tmpdir(), "salt-doctor-"));
  write(
    "package.json",
    JSON.stringify({
      packageManager: "yarn@4.0.0",
      workspaces: ["packages/**"],
      devDependencies: { vitest: "*" },
    }),
  );
  write(".yarnrc.yml", "yarnPath: .yarn/releases/yarn-4.0.0.cjs\n");
  write(".yarn/releases/yarn-4.0.0.cjs");
  write("node_modules/vitest/package.json", "{}");
  write(
    "packages/core/package.json",
    JSON.stringify({
      name: "@salt-ds/core",
      dependencies: { react: "*" },
      typings: "dist-types/index.d.ts",
      publishConfig: { module: "dist-es/index.js", main: "dist-cjs/index.js" },
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(root, { recursive: true, force: true });
});

it("spots a missing workspace dependency even in a populated node_modules", async () => {
  const checks = await diagnose({ root });
  expect(checks).toContainEqual({
    id: "yarn",
    status: "pass",
    message: "yarn@4.0.0 via node .yarn/releases/yarn-4.0.0.cjs",
  });
  expect(checks).toContainEqual(
    expect.objectContaining({
      id: "dependencies",
      status: "fail",
      message: "Missing react",
      remedy: expect.stringContaining("yarn install --immutable"),
    }),
  );
  expect(checks.map((check) => check.id)).not.toContain("browser");
  write("packages/core/node_modules/react/package.json", "{}");
  expect(await diagnose({ root })).toContainEqual(
    expect.objectContaining({
      id: "dependencies",
      status: "pass",
    }),
  );
});

it("rejects mismatches between the manifest, active Yarn and vendored CLI", async () => {
  vi.stubEnv("npm_config_user_agent", "yarn/1.22.0 npm/?");
  expect(await diagnose({ root })).toContainEqual(
    expect.objectContaining({
      id: "yarn",
      status: "fail",
    }),
  );
  vi.stubEnv("npm_config_user_agent", "yarn/4.0.0 npm/?");
  write(".yarnrc.yml", "yarnPath: .yarn/releases/yarn-3.0.0.cjs\n");
  expect(await diagnose({ root })).toContainEqual(
    expect.objectContaining({
      id: "yarn",
      status: "fail",
    }),
  );
});

it("only blocks built-package checks on missing or stale artifacts", async () => {
  write("node_modules/react/package.json", "{}");
  expect(await diagnose({ root })).toContainEqual(
    expect.objectContaining({
      id: "build",
      status: "warn",
      message: "@salt-ds/core (missing)",
    }),
  );
  const output = write("packages/core/dist-es/index.js");
  write("packages/core/dist-cjs/index.js");
  write("packages/core/dist-types/index.d.ts");
  const test = write("packages/core/src/__tests__/anything.ts");
  utimesSync(test, 2000000000, 2000000000);
  expect(
    (await diagnose({ root, build: true })).every(
      (check) => check.status === "pass",
    ),
  ).toBe(true);
  write("packages/core/src/button/Button.tsx");
  utimesSync(output, 10, 10);
  expect(await diagnose({ root, build: true })).toContainEqual(
    expect.objectContaining({
      id: "build",
      status: "fail",
      message: "@salt-ds/core (stale)",
    }),
  );
});

it("reports an invalid Chromium override instead of probing another browser", async () => {
  vi.stubEnv("TEST_BROWSER", "chromium");
  vi.stubEnv("SALT_CHROMIUM_EXECUTABLE", path.join(root, "no-such-chromium"));
  expect(await diagnose({ root, browser: true })).toContainEqual(
    expect.objectContaining({
      id: "browser",
      status: "fail",
      message: expect.stringContaining("no-such-chromium"),
    }),
  );
});
