import path from "node:path";
import ts from "typescript";

// Follow the same path aliases as the browser config, including ~stories.
// Following every re-export of @salt-ds/core would select nearly every test.
export function affectedTests(files, tests) {
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  if (config.error) return null;
  const { options, errors } = ts.parseJsonConfigFileContent(
    config.config,
    ts.sys,
    process.cwd(),
  );
  if (errors.length) return null;
  const setup = "test/browser/setup.ts";
  const program = ts.createProgram([...tests, setup], options);
  const checker = program.getTypeChecker();
  const consumers = new Map();
  function link(from, target) {
    if (!target || !ts.isSourceFile(target)) return;
    const file = path.resolve(target.fileName);
    if (!consumers.has(file)) consumers.set(file, new Set());
    consumers.get(file).add(from);
  }
  for (const source of program.getSourceFiles()) {
    if (
      source.isDeclarationFile ||
      program.isSourceFileFromExternalLibrary(source)
    )
      continue;
    const from = path.resolve(source.fileName);
    function visit(node) {
      if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
        if (!node.moduleSpecifier) return;
        const specifier = node.moduleSpecifier;
        const bindings = node.importClause?.namedBindings;
        if (
          bindings &&
          ts.isNamedImports(bindings) &&
          !node.importClause.name &&
          /^@salt-ds\/(core|lab|date-components)$/.test(specifier.text)
        ) {
          for (const { name } of bindings.elements) {
            const symbol = checker.getSymbolAtLocation(name);
            if (!symbol) continue;
            for (const decl of checker.getAliasedSymbol(symbol).declarations ??
              []) {
              link(from, decl.getSourceFile());
            }
          }
        } else {
          link(from, checker.getSymbolAtLocation(specifier)?.valueDeclaration);
        }
      } else if (
        ts.isCallExpression(node) &&
        node.expression.kind === ts.SyntaxKind.ImportKeyword
      ) {
        link(
          from,
          checker.getSymbolAtLocation(node.arguments[0])?.valueDeclaration,
        );
      } else {
        ts.forEachChild(node, visit);
      }
    }
    ts.forEachChild(source, visit);
  }

  const affected = new Set();
  for (const file of files) {
    const targets = new Set([path.resolve(file)]);
    for (const target of targets) {
      for (const consumer of consumers.get(target) ?? []) targets.add(consumer);
    }
    if (targets.has(path.resolve(setup))) return null;
    const matches = tests.filter((test) => targets.has(path.resolve(test)));
    if (!matches.length) return null;
    for (const test of matches) affected.add(test);
  }
  return [...affected].sort();
}
