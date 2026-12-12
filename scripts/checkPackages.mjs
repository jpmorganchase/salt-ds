import { execFile as execFileCallback } from "node:child_process";
import {
  access,
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  stat,
} from "node:fs/promises";
import { builtinModules } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import ts from "typescript";
import { readManifest } from "../packages/cli/lib/agents-md.mjs";
import {
  containsSiteOnlyContent,
  publishesDocs,
} from "../tooling/agent-docs/src/config.mjs";

const execFile = promisify(execFileCallback);
const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const packagesDir = path.join(rootDir, "packages");
const dependencyFields = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];
const publishedDependencyFields = [
  "dependencies",
  "optionalDependencies",
  "peerDependencies",
];

async function run(command, args) {
  return execFile(command, args, {
    cwd: rootDir,
    maxBuffer: 20 * 1024 * 1024,
    windowsHide: true,
  });
}

async function runYarn(args) {
  // Execute the repository's Yarn release directly; execFile cannot launch .cmd
  // wrappers on Windows, and packing must use the same Yarn version as builds.
  const yarnrc = await readFile(path.join(rootDir, ".yarnrc.yml"), "utf8");
  const yarnPath = yarnrc.match(/^yarnPath:\s*(.+)$/m)?.[1].trim();
  if (!yarnPath) {
    throw new Error("Missing yarnPath in .yarnrc.yml");
  }
  return run(process.execPath, [path.resolve(rootDir, yarnPath), ...args]);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

async function discoverPackages() {
  const entries = await readdir(packagesDir, { withFileTypes: true });
  const packages = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        const directory = path.join(packagesDir, entry.name);
        const manifestPath = path.join(directory, "package.json");
        if (!(await pathExists(manifestPath))) return null;
        const manifest = await readJson(manifestPath);
        return { directory, manifest };
      }),
  );

  return packages.filter((pkg) => pkg && pkg.manifest.private !== true);
}

function checkBoundaries(manifest) {
  const dependencies = new Set(
    dependencyFields.flatMap((field) => Object.keys(manifest[field] ?? {})),
  );
  const violations = (manifest.forbiddenDependencies ?? []).filter((name) =>
    dependencies.has(name),
  );

  return violations.length === 0
    ? []
    : [`cannot depend on ${violations.join(", ")}`];
}

async function pathExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

function packagePath(directory, target) {
  return path.join(directory, target.replace(/^\.?\//, ""));
}

async function checkAgentDocs(manifest, directory) {
  if (!publishesDocs(manifest.files)) return [];
  // salt-ds init indexes manifest.json, and salt-ds check reads
  // salt-check.json, in each package's docs.
  const required = ["index.md", "manifest.json", "salt-check.json"];
  const errors = [];
  for (const file of required) {
    if (!(await pathExists(path.join(directory, "docs", file)))) {
      errors.push(
        `is missing docs/${file}; run yarn build to generate agent docs`,
      );
    }
  }
  if (errors.length === 0) {
    const docs = path.join(directory, "docs");
    for (const entry of await readdir(docs, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!entry.isFile()) continue;
      const file = path.join(entry.parentPath, entry.name);
      if (containsSiteOnlyContent(await readFile(file, "utf8"))) {
        errors.push(
          `contains site-only content in ${path.relative(directory, file)}`,
        );
      }
    }
    try {
      readManifest(directory, manifest.name.replace(/^@salt-ds\//, ""));
    } catch (error) {
      errors.push(error.message);
    }
    let data;
    try {
      data = JSON.parse(
        await readFile(path.join(directory, "docs", "salt-check.json"), "utf8"),
      );
    } catch (error) {
      errors.push(`has unreadable docs/salt-check.json: ${error.message}`);
      return errors;
    }
    if (
      data.schemaVersion !== 1 ||
      data.name !== manifest.name ||
      data.version !== manifest.version
    ) {
      errors.push(
        "has docs/salt-check.json for another package, version or schema",
      );
    }
  }
  return errors;
}

async function checkCssPackage(pkg, temporaryDirectory) {
  const { manifest } = pkg;
  const { packageDirectory: directory, packedManifest } = await packPackage(
    manifest,
    temporaryDirectory,
  );
  const targets = new Set([manifest.style, ...(manifest.files ?? [])]);
  const errors = [];

  for (const target of targets) {
    if (
      typeof target !== "string" ||
      !(await pathExists(packagePath(directory, target)))
    ) {
      errors.push(`missing output ${target}`);
    }
  }

  errors.push(...(await checkAgentDocs(packedManifest, directory)));
  return errors;
}

function findWorkspaceRanges(value, field = "package.json") {
  if (typeof value === "string") {
    return value.startsWith("workspace:") ? [field] : [];
  }
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      findWorkspaceRanges(item, `${field}[${index}]`),
    );
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, item]) =>
      findWorkspaceRanges(item, `${field}.${key}`),
    );
  }
  return [];
}

function packageNameFromSpecifier(specifier) {
  if (/^(\.|\/|node:)/.test(specifier)) {
    return undefined;
  }
  const [scopeOrName, name] = specifier.split("/");
  return scopeOrName.startsWith("@") ? `${scopeOrName}/${name}` : scopeOrName;
}

async function isFile(filePath) {
  try {
    return (await stat(filePath)).isFile();
  } catch {
    return false;
  }
}

// `yarn pack` silently drops some paths, such as nested node_modules, so a
// bundled helper could be missing from the archive while the build succeeds.
async function resolvesInPackage(packageDirectory, file, specifier) {
  const target = path.resolve(packageDirectory, path.dirname(file), specifier);
  const relativeTarget = path.relative(packageDirectory, target);
  if (relativeTarget === ".." || relativeTarget.startsWith(`..${path.sep}`)) {
    return false;
  }
  // Built JavaScript imports exact files; declarations omit extensions.
  const candidates = /\.d\.[cm]?ts$/.test(file)
    ? [
        `${target}.d.ts`,
        path.join(target, "index.d.ts"),
        target.replace(/\.js$/, ".d.ts"),
      ]
    : [target];
  for (const candidate of candidates) {
    if (await isFile(candidate)) {
      return true;
    }
  }
  return false;
}

// Biome checks source imports; this catches references added by the build,
// such as types that tsc inlines from transitive dependencies, and relative
// imports of files that are missing from the packed archive.
async function findImportErrors(packageDirectory, manifest) {
  const declared = new Set([
    manifest.name,
    ...builtinModules,
    ...publishedDependencyFields.flatMap((field) =>
      Object.keys(manifest[field] ?? {}),
    ),
  ]);
  const undeclared = new Map();
  const unresolved = [];
  const files = await readdir(packageDirectory, { recursive: true });

  for (const file of files) {
    if (!/(\.[cm]?js|\.d\.[cm]?ts)$/.test(file)) {
      continue;
    }
    const source = await readFile(path.join(packageDirectory, file), "utf8");
    const { importedFiles, typeReferenceDirectives } = ts.preProcessFile(
      source,
      true,
      true,
    );
    for (const { fileName: specifier } of [
      ...importedFiles,
      ...typeReferenceDirectives,
    ]) {
      const name = packageNameFromSpecifier(specifier);
      if (name && !declared.has(name) && !undeclared.has(name)) {
        undeclared.set(name, file);
      }
    }
    for (const { fileName: specifier } of importedFiles) {
      if (
        specifier.startsWith(".") &&
        !(await resolvesInPackage(packageDirectory, file, specifier))
      ) {
        unresolved.push(`${file} imports missing file ${specifier}`);
      }
    }
  }

  return [
    ...[...undeclared].map(
      ([name, file]) => `references undeclared dependency ${name} in ${file}`,
    ),
    ...unresolved,
  ];
}

/** Packs a package and returns the extracted directory and packed manifest. */
async function packPackage(manifest, temporaryDirectory) {
  const archiveName = `${manifest.name
    .replace(/^@/, "")
    .replaceAll("/", "-")}.tgz`;
  const archivePath = path.join(temporaryDirectory, archiveName);
  const extractedDirectory = path.join(
    temporaryDirectory,
    archiveName.replace(/\.tgz$/, ""),
  );

  await runYarn(["workspace", manifest.name, "pack", "--out", archivePath]);
  await mkdir(extractedDirectory);
  await run("tar", ["-xzf", archivePath, "-C", extractedDirectory]);
  const packageDirectory = path.join(extractedDirectory, "package");
  return {
    packageDirectory,
    packedManifest: await readJson(path.join(packageDirectory, "package.json")),
  };
}

/** A command-line package: every bin target is a packed file. */
async function checkBinPackage(pkg, temporaryDirectory) {
  const { packageDirectory, packedManifest } = await packPackage(
    pkg.manifest,
    temporaryDirectory,
  );
  const errors = [];
  const bins =
    typeof packedManifest.bin === "string"
      ? { [packedManifest.name]: packedManifest.bin }
      : packedManifest.bin;
  for (const [name, target] of Object.entries(bins)) {
    try {
      if (!(await stat(packagePath(packageDirectory, target))).isFile()) {
        errors.push(`bin ${name} target is not a file: ${target}`);
      }
    } catch {
      errors.push(`bin ${name} points to missing file ${target}`);
    }
  }
  const workspaceRanges = findWorkspaceRanges(packedManifest);
  if (workspaceRanges.length > 0) {
    errors.push(
      `contains unresolved workspace ranges at ${workspaceRanges.join(", ")}`,
    );
  }
  errors.push(...(await findImportErrors(packageDirectory, packedManifest)));
  return errors;
}

async function checkJavaScriptPackage(pkg, temporaryDirectory) {
  const { packageDirectory, packedManifest } = await packPackage(
    pkg.manifest,
    temporaryDirectory,
  );
  const errors = [];
  const workspaceRanges = findWorkspaceRanges(packedManifest);

  if (workspaceRanges.length > 0) {
    errors.push(
      `contains unresolved workspace ranges at ${workspaceRanges.join(", ")}`,
    );
  }

  for (const field of ["main", "module", "typings"]) {
    const target = packedManifest[field];
    if (
      typeof target !== "string" ||
      path.isAbsolute(target) ||
      target.split(/[\\/]/).includes("..")
    ) {
      errors.push(`has invalid ${field} target ${target}`);
      continue;
    }

    try {
      const targetStat = await stat(packagePath(packageDirectory, target));
      if (!targetStat.isFile()) {
        errors.push(`${field} target is not a file: ${target}`);
      }
    } catch {
      errors.push(`${field} points to missing file ${target}`);
    }
  }

  for (const directory of ["src", "scripts"]) {
    if (await pathExists(path.join(packageDirectory, directory))) {
      errors.push(`contains unintended ${directory}/ files`);
    }
  }

  errors.push(...(await findImportErrors(packageDirectory, packedManifest)));
  errors.push(...(await checkAgentDocs(packedManifest, packageDirectory)));

  return errors;
}

const packages = await discoverPackages();
const temporaryDirectory = await mkdtemp(path.join(tmpdir(), "salt-packages-"));
const errors = [];

try {
  for (const pkg of packages) {
    console.log(`Checking ${pkg.manifest.name}`);
    const packageErrors = [
      ...checkBoundaries(pkg.manifest),
      ...(pkg.manifest.main
        ? await checkJavaScriptPackage(pkg, temporaryDirectory)
        : pkg.manifest.bin
          ? await checkBinPackage(pkg, temporaryDirectory)
          : await checkCssPackage(pkg, temporaryDirectory)),
    ];

    errors.push(
      ...packageErrors.map((error) => `${pkg.manifest.name}: ${error}`),
    );
  }
} finally {
  await rm(temporaryDirectory, { recursive: true, force: true });
}

if (errors.length > 0) {
  for (const error of errors) {
    console.error(error);
  }
  process.exitCode = 1;
} else {
  console.log(`Checked ${packages.length} packages`);
}
