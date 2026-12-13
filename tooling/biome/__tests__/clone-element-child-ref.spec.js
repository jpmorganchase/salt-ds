import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

const require = createRequire(import.meta.url);

it("does not suppress a clone ref diagnostic because a different clone preserves its child ref", () => {
  const fixture = mkdtempSync(path.join(tmpdir(), "salt-clone-ref-lint-"));
  try {
    const plugin = "clone-element-child-ref.grit";
    copyFileSync(
      new URL(`../${plugin}`, import.meta.url),
      path.join(fixture, plugin),
    );
    writeFileSync(
      path.join(fixture, "biome.json"),
      JSON.stringify({ plugins: [`./${plugin}`] }),
    );
    writeFileSync(
      path.join(fixture, "fixture.tsx"),
      `cloneElement(child, {});
cloneElement(child, { ref: getRefFromChildren(child) });
cloneElement(child, { ref: getRefFromChildren(otherChild) });
React.cloneElement(child, { ref });
const handleRef = useForkRef(getRefFromChildren(child), ref);
cloneElement(child, {
  // biome-ignore lint/plugin/clone-element-child-ref: handleRef merges this child's ref.
  ref: handleRef
});
cloneElement(otherChild, { ref: handleRef });`,
    );
    const result = spawnSync(
      process.execPath,
      [
        require.resolve("@biomejs/biome/bin/biome"),
        "lint",
        "--only=plugin",
        "--reporter=json",
        "fixture.tsx",
      ],
      { cwd: fixture, encoding: "utf8" },
    );
    expect(result.status).toBe(0);
    const { diagnostics } = JSON.parse(result.stdout);
    expect(
      diagnostics.map(({ location, severity }) => [
        location.start.line,
        severity,
      ]),
    ).toEqual([
      [3, "warning"],
      [4, "warning"],
      [10, "warning"],
    ]);
  } finally {
    rmSync(fixture, { force: true, recursive: true });
  }
});
