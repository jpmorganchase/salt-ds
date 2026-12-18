import { readFileSync } from "node:fs";
import { join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import glob from "fast-glob";
import ts from "typescript";
import { expect, it } from "vitest";

const cwd = fileURLToPath(new URL("../../", import.meta.url));
const packages = new Map(
  glob.sync("packages/*/package.json", { cwd }).map((file) => {
    const manifest = JSON.parse(readFileSync(join(cwd, file), "utf8"));
    return [manifest.name, manifest];
  }),
);

function crossesBoundary(file, specifier) {
  const [id] = specifier.replaceAll("\\", "/").split(/[?#]/);
  if (id.startsWith(".")) {
    const owner = file.split("/").slice(0, 2).join("/");
    const target = posix.join(posix.dirname(file), id);
    return target !== owner && !target.startsWith(`${owner}/`);
  }

  const [scope, name, ...segments] = id.split("/");
  const manifest = packages.get(`${scope}/${name}`);
  if (!manifest || !segments.length) return false;

  // A build directory in "files" ships to npm but isn't a public entry point.
  // Date adapters declare their public subpaths in the published export map.
  const subpath = segments.join("/");
  const exports = manifest.publishConfig?.exports ?? manifest.exports;
  if (exports) return !exports[`./${subpath}`];

  // Stylesheets are also consumed directly, e.g. @salt-ds/theme/css/baseline.css.
  return !(
    subpath.endsWith(".css") &&
    posix.normalize(subpath) === subpath &&
    manifest.files?.some((entry) => {
      const asset = entry.replace(/^\//, "");
      return (
        subpath === asset || (asset === "css" && subpath.startsWith("css/"))
      );
    })
  );
}

function moduleSpecifier(node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
    return node.moduleSpecifier;
  }
  if (ts.isExternalModuleReference(node)) return node.expression;
  if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
    return node.argument.literal;
  }
  if (
    ts.isCallExpression(node) &&
    (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === "require"))
  ) {
    return node.arguments[0];
  }
}

function violations(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
  const errors = [];
  function visit(node) {
    const specifier = moduleSpecifier(node);
    if (
      specifier &&
      ts.isStringLiteralLike(specifier) &&
      crossesBoundary(file, specifier.text)
    ) {
      const { line } = source.getLineAndCharacterOfPosition(
        specifier.getStart(source),
      );
      errors.push(`${file}:${line + 1} → ${specifier.text}`);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return errors;
}

const fixture = "packages/lab/src/example/Example.tsx";

it("rejects relative escapes and private package subpaths, including types and lazy imports", () => {
  const input = [
    'import type { ButtonProps } from "../../../core/src/button";',
    'export * from "../example/../../../lab-extra/src";',
    'type T = import("@salt-ds/core/dist-types/button").ButtonProps;',
    "const lazy = import(`@salt-ds/core/dist-es/button`);",
    'const common = require("@salt-ds/core/dist-cjs/button");',
    'import adapter = require("@salt-ds/date-adapters/internal");',
    'import "@salt-ds/theme/css/../src/private.css";',
    'import "@salt-ds/core/dist-es/button/Button.css";',
    String.raw`import "..\\..\\..\\core\\src\\button";`,
  ].join("\n");
  expect(violations(fixture, input)).toEqual([
    `${fixture}:1 → ../../../core/src/button`,
    `${fixture}:2 → ../example/../../../lab-extra/src`,
    `${fixture}:3 → @salt-ds/core/dist-types/button`,
    `${fixture}:4 → @salt-ds/core/dist-es/button`,
    `${fixture}:5 → @salt-ds/core/dist-cjs/button`,
    `${fixture}:6 → @salt-ds/date-adapters/internal`,
    `${fixture}:7 → @salt-ds/theme/css/../src/private.css`,
    `${fixture}:8 → @salt-ds/core/dist-es/button/Button.css`,
    String.raw`${fixture}:9 → ..\..\..\core\src\button`,
  ]);
});

it("allows local modules, public Salt imports, third-party subpaths and example text", () => {
  const input = [
    'import "../other/../utils";',
    'export { Button } from "@salt-ds/core";',
    'import { AdapterDayjs } from "@salt-ds/date-adapters/dayjs";',
    'import "@salt-ds/theme/css/baseline.css?inline";',
    'import "@salt-ds/ag-grid-theme/salt-ag-theme.css";',
    'import "react/jsx-runtime";',
    'const example = <code>require("@salt-ds/core/dist-es/button")</code>;',
  ].join("\n");
  expect(violations(fixture, input)).toEqual([]);
});

it("keeps package source imports local or on public entry points", () => {
  const files = glob.sync(
    "packages/*/src/**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}",
    {
      cwd,
      ignore: ["**/__tests__/**"],
    },
  );
  expect(files.length).toBeGreaterThan(0);
  expect(
    files.flatMap((file) =>
      violations(file, readFileSync(join(cwd, file), "utf8")),
    ),
  ).toEqual([]);
});
