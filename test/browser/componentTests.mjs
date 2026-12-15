import { globSync } from "node:fs";
import path from "node:path";

export const componentTestPattern =
  "packages/*/src/__tests__/__e2e__/**/*.browser.test.tsx";

export function componentTestFiles() {
  // Playwright can create a trace directory named after the test file.
  return globSync(componentTestPattern, {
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
