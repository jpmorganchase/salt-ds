import { globSync } from "node:fs";
import path from "node:path";

export const componentTestPattern =
  "packages/*/src/__tests__/__e2e__/**/*.browser.test.tsx";

function files(pattern) {
  // Playwright can create a trace directory named after the test file.
  return globSync(pattern, {
    withFileTypes: true,
    exclude: ["**/__traces__/**"],
  })
    .filter((entry) => entry.isFile())
    .map((entry) =>
      path
        .relative(process.cwd(), path.join(entry.parentPath, entry.name))
        .split(path.sep)
        .join("/"),
    );
}

export function componentTestFiles() {
  return files(componentTestPattern);
}

// Every file the browser config runs, sorted for stable comparisons.
export function browserTestFiles() {
  return [
    ...componentTestFiles(),
    ...files("test/browser/**/*.browser.test.tsx"),
  ].sort();
}

// Suites that skip themselves entirely below a React major version. A file
// listed here may report no passing tests on older React; every other file
// must pass at least one test.
export const minimumReact = {
  "packages/react-resizable-panels-theme/src/__tests__/__e2e__/react-resizable-panels-theme.browser.test.tsx": 18,
};
