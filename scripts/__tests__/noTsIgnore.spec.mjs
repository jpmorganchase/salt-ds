import { existsSync, readFileSync } from "node:fs";
import { execa } from "execa";
import ts from "typescript";
import { expect, it } from "vitest";

function ignoredLines(file, text) {
  if (!text.includes("@ts-ignore")) return [];

  // Let the compiler distinguish directives (including JSX comments) from strings.
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  return (source.commentDirectives ?? [])
    .filter(({ type }) => type === ts.CommentDirectiveType.Ignore)
    .map(
      ({ range }) => source.getLineAndCharacterOfPosition(range.pos).line + 1,
    );
}

it("detects line, inline and JSX directives but ignores text and negative type tests", () => {
  const fixture = [
    "// @ts-ignore",
    'const text = "// @ts-ignore";',
    "const value = flag ? 1 : //@ts-ignore",
    "  2;",
    "const content = <div>",
    "  {/** @ts-ignore incorrect types **/}",
    "  <Picker />",
    "</div>;",
    "// @ts-expect-error",
    "const invalid: number = false;",
  ].join("\n");
  expect(ignoredLines("fixture.tsx", fixture)).toEqual([1, 3, 6]);
});

it("contains no @ts-ignore directives in repository source", async () => {
  // Include new local files and paths excluded by Biome (e.g. color-chooser).
  const { stdout } = await execa("git", [
    "ls-files",
    "-z",
    "--cached",
    "--others",
    "--exclude-standard",
    "--",
    "*.[jt]s",
    "*.[jt]sx",
    "*.[cm][jt]s",
  ]);
  // The index also lists local deletions until they are staged.
  const files = stdout.split("\0").filter((file) => file && existsSync(file));

  const violations = files.flatMap((file) =>
    ignoredLines(file, readFileSync(file, "utf8")).map(
      (line) => `${file}:${line}`,
    ),
  );
  expect(violations).toEqual([]);
});
