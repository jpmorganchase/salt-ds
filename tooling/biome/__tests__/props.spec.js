import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";

const require = createRequire(import.meta.url);

function lintFixture(plugin, source, expectedExitCode) {
  const fixture = mkdtempSync(path.join(tmpdir(), "salt-prop-lint-"));
  try {
    copyFileSync(
      new URL(`../${plugin}`, import.meta.url),
      path.join(fixture, plugin),
    );
    writeFileSync(
      path.join(fixture, "biome.json"),
      JSON.stringify({ plugins: [`./${plugin}`] }),
    );
    writeFileSync(path.join(fixture, "fixture.tsx"), source);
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
    expect(result.status, result.stderr).toBe(expectedExitCode);
    const { diagnostics } = JSON.parse(result.stdout);
    return diagnostics.map(({ location, severity }) => [
      location.start.line,
      severity,
    ]);
  } finally {
    rmSync(fixture, { force: true, recursive: true });
  }
}

it("does not suppress a clone ref diagnostic because a different clone preserves its child ref", () => {
  const diagnostics = lintFixture(
    "clone-element-child-ref.grit",
    `cloneElement(child, {});
cloneElement(child, { ref: getRefFromChildren(child) });
cloneElement(child, { ref: getRefFromChildren(otherChild) });
React.cloneElement(child, { id, ref, className });
const handleRef = useForkRef(getRefFromChildren(child), ref);
cloneElement(child, {
  // biome-ignore lint/plugin/clone-element-child-ref: handleRef merges this child's ref.
  ref: handleRef
});
cloneElement(otherChild, { ref: handleRef });`,
    0,
  );
  expect(diagnostics).toEqual([
    [3, "warning"],
    [4, "warning"],
    [10, "warning"],
  ]);
});

it("only flags props getters followed by a spread of destructured rest props", () => {
  const diagnostics = lintFixture(
    "props-getter-before-rest.grit",
    `const metadata = { "data-record-id": "42" };
const Panel = ({ ...rest }) => <div {...getFloatingProps()} {...metadata} />;
function Trigger(props) {
  const { children, ...button } = props;
  return <button {...getReferenceProps()} {...button}>{children}</button>;
}
const Item = ({ id, ...extra }) => <li {...getItemProps()} {...extra} />;
const Correct = ({ id, ...rest }) => <li {...getItemProps(rest)} {...metadata} />;`,
    1,
  );
  expect(diagnostics).toEqual([
    [5, "error"],
    [7, "error"],
  ]);
});

it("allows a data spread when a callback has an unrelated rest parameter of the same name", () => {
  const diagnostics = lintFixture(
    "props-getter-before-rest.grit",
    `function Panel() {
  const metadata = { "data-record-id": "42" };
  const render = ({ ...metadata }) => <span {...metadata} />;
  return <div {...getFloatingProps()} {...metadata}>{render({})}</div>;
}`,
    0,
  );
  expect(diagnostics).toEqual([]);
});

it("allows refs passed to a nested input without replacing the cloned child's ref", () => {
  const diagnostics = lintFixture(
    "clone-element-child-ref.grit",
    `cloneElement(child, { inputProps: { ref } });
React.cloneElement(child, { inputProps: { ref: inputRef }, disabled: true });`,
    0,
  );
  expect(diagnostics).toEqual([]);
});
