// salt-ds init: sets up coding agents with the documentation of the target
// application's installed Salt packages.
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { CHECK_DATA_FILE, realPath, saltPackages } from "./packages.mjs";

export const BEGIN_MARKER = "<!-- BEGIN:salt-ds-agent-docs -->";
export const END_MARKER = "<!-- END:salt-ds-agent-docs -->";
export const MANIFEST_FILE = "manifest.json";

const GUIDANCE_PAGES = {
  accessibility: "getting-started/fixing-accessibility.md",
  styling: "getting-started/styling-by-meaning.md",
};

/** Optional guides from the application's installed Core documentation. */
export function guidancePages(manifests) {
  const core = manifests.find(({ name }) => name === "@salt-ds/core");
  if (!core) return {};
  return Object.fromEntries(
    Object.entries(GUIDANCE_PAGES).flatMap(([purpose, expectedPath]) => {
      const page = core.pages.find(({ path }) => path === expectedPath);
      return page ? [[purpose, path.posix.join(core.docsPath, page.path)]] : [];
    }),
  );
}

/** Guide paths and the check command are relative to the instructions file. */
export function instructions({ check, guidance = {} } = {}) {
  return [
    "Before writing or editing Salt UI, read the relevant pages in the index below. They match this application's installed `@salt-ds/*` package versions.",
    ...(guidance.accessibility
      ? [
          `For an accessibility repair or a failing accessibility check, also read \`${guidance.accessibility}\` and the affected components' accessibility guidance.`,
        ]
      : []),
    "When an action changes content away from the user's focus, such as filtering a list, adding or deleting a row, or showing a result, announce the change with `useAriaAnnouncer` as well as showing it, unless a Salt component already announces it, such as `Toast`. If an action removes the focused element, move focus to a control that remains.",
    "Prefer component props, such as `Text`'s `color`; otherwise use semantic characteristic colour tokens. Raw colour foundations (including RGB/alpha) and colour palettes are theme internals. Use non-colour foundations only as documented, such as spacing.",
    ...(guidance.styling
      ? [
          `Salt styles by meaning, not by value: for a requested colour, weight, size or spacing, use the Salt variant or the token its guidance gives for that use, never your own value or an override of Salt's tokens, and say what you used. See \`${guidance.styling}\`.`,
        ]
      : []),
    check
      ? `Before you finish, run \`${check}\` from this file's folder. Fix errors and review advisory warnings against the installed guidance and intended behavior before changing code.`
      : "Before you finish, check each Salt prop against its component page's props table and avoid deprecated props.",
    "Under each props table, pages list the attributes a component also accepts and the Salt types the table names; use the installed type declarations for anything else, such as whether attributes belong on the wrapper or an inputProps slot.",
    ...(check
      ? []
      : [
          "Check each `--salt-*` token against the installed `@salt-ds/theme` references for its intended use and availability in the selected theme.",
        ]),
    `${Object.keys(guidance).length > 0 ? "Guide and index paths" : "Index paths"} are relative to \`root\`, which is relative to this file.`,
    "Names in brackets after page names are other names for the same component.",
  ].join(" ");
}

/** The salt-ds check command, run from `base`, for the application at `project`. */
export function checkCommand({ base, project }) {
  const relative = toPosix(path.relative(base, project)) || ".";
  // Quoted when it has spaces or other characters a shell would split on.
  const argument = /^[\w@%+=:,./-]+$/.test(relative)
    ? relative
    : `"${relative.replace(/["\\$`]/g, "\\$&")}"`;
  // The scoped name: npx uses an installed copy, or fetches this package.
  return `npx @salt-ds/cli check${relative === "." ? "" : ` --project ${argument}`} --changed`;
}

export function agentsBlock({ root = ".", lines, check, guidance }) {
  return [
    BEGIN_MARKER,
    "",
    "## Salt Design System",
    "",
    instructions({ check, guidance }),
    "",
    [`[Salt docs index]|root: ${root}`, ...lines].join("\n"),
    "",
    END_MARKER,
  ].join("\n");
}

const UNSAFE_ALIAS_CHARACTERS = /[[\]{}|;,]/g;

function compare(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

/**
 * One line per docs folder, preserving each package's actual installed path.
 * Package versions are left out so that the block, which projects commit,
 * changes only when pages do; each page states its version.
 */
export function indexLines(manifests) {
  const ordered = [...manifests].sort((left, right) => {
    const leftCore = left.name === "@salt-ds/core";
    const rightCore = right.name === "@salt-ds/core";
    return (
      Number(rightCore) - Number(leftCore) || compare(left.name, right.name)
    );
  });
  const lines = [];
  for (const { docsPath, pages } of ordered) {
    const folders = new Map();
    for (const page of pages) {
      const folder = path.posix.dirname(page.path);
      const pageName = path.posix.basename(page.path);
      const aliases = (page.aliases ?? [])
        .map((alias) =>
          alias
            .replace(UNSAFE_ALIAS_CHARACTERS, " ")
            .replace(/\s+/g, " ")
            .trim(),
        )
        .filter(Boolean);
      const key = folder === "." ? "" : `/${folder}`;
      if (!folders.has(key)) folders.set(key, []);
      folders.get(key).push({
        name: pageName,
        entry:
          aliases.length > 0 ? `${pageName}[${aliases.join(";")}]` : pageName,
      });
    }
    for (const key of [...folders.keys()].sort(compare)) {
      const entries = folders
        .get(key)
        .sort((left, right) => compare(left.name, right.name))
        .map(({ entry }) => entry);
      lines.push(`|${docsPath}${key}:{${entries.join(",")}}`);
    }
  }
  return lines;
}

const CLAUDE_IMPORT = "@AGENTS.md";
const COPILOT_INSTRUCTIONS = path.join(".github", "copilot-instructions.md");
const USAGE = `Usage: salt-ds init [options]

Adds an index of your project's installed Salt docs to AGENTS.md and makes
CLAUDE.md import AGENTS.md. It reads the packages resolved from the
application and does not install or upgrade Salt packages.

Options:
  --project <path>  Application whose packages to index (default: --dir or cwd)
  --dir <path>      Folder holding AGENTS.md (default: project folder)
  --copilot         Add a pointer to the application's AGENTS.md in
                    .github/copilot-instructions.md
  --check           Change nothing; exit with 1 if any file needs updating
  --no-claude       Leave CLAUDE.md alone
  --script <name>   Run "salt-ds check" first in a package.json script.
                    Use check:salt to create a dedicated script.
  --help            Show this help`;

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    throw new Error(`Cannot read ${file}: ${error.message}`);
  }
}

function requireFile(file) {
  try {
    if (statSync(file).isFile()) return;
  } catch {
    // Report directories and missing files with the same actionable diagnostic.
  }
  throw new Error(`Missing documentation file: ${file}`);
}

function requireDirectory(directory, option) {
  try {
    if (statSync(directory).isDirectory()) return;
  } catch {
    // The option name makes an invalid application/output folder easy to find.
  }
  throw new Error(`${option} must name an existing directory: ${directory}`);
}

function toPosix(value) {
  return value.split(path.sep).join("/");
}

export function readManifest(packageDir, directory, outputDir = packageDir) {
  const name = `@salt-ds/${directory}`;
  const docsDir = path.join(packageDir, "docs");
  const manifestPath = path.join(docsDir, MANIFEST_FILE);
  if (!existsSync(manifestPath)) {
    throw new Error(
      `${name} is missing ${manifestPath}. Install a version of ${name} that includes agent documentation.`,
    );
  }
  const installed = readJson(path.join(packageDir, "package.json"));
  const manifest = readJson(manifestPath);
  const invalid = (reason) => {
    throw new Error(
      `Invalid documentation manifest ${manifestPath}: ${reason}`,
    );
  };
  if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
    invalid("expected an object");
  }
  if (manifest.schemaVersion !== 1) {
    invalid("schemaVersion must be 1");
  }
  if (manifest.name !== name || installed?.name !== name) {
    invalid(`package name must be ${name}`);
  }
  if (
    typeof manifest.version !== "string" ||
    !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(
      manifest.version,
    ) ||
    manifest.version !== installed.version
  ) {
    invalid(`version must match the installed package (${installed.version})`);
  }
  if (!Array.isArray(manifest.pages) || manifest.pages.length === 0) {
    invalid("pages must be a nonempty array");
  }
  requireFile(path.join(docsDir, "index.md"));
  const pagePaths = new Set();
  for (const page of manifest.pages) {
    if (
      !page ||
      typeof page.path !== "string" ||
      !page.path.endsWith(".md") ||
      /[\\\r\n\0]/.test(page.path) ||
      page.path.split("/").some((part) => ["", ".", ".."].includes(part)) ||
      typeof page.title !== "string" ||
      page.title.trim() === "" ||
      (page.aliases !== undefined &&
        (!Array.isArray(page.aliases) ||
          page.aliases.some((alias) => typeof alias !== "string")))
    ) {
      invalid(
        "each page needs a relative Markdown path, title and string aliases",
      );
    }
    if (pagePaths.has(page.path)) invalid(`duplicate page ${page.path}`);
    pagePaths.add(page.path);
    requireFile(path.join(docsDir, page.path));
  }
  return {
    directory,
    name,
    version: manifest.version,
    docsDir,
    docsPath: toPosix(path.relative(outputDir, docsDir)),
    pages: manifest.pages,
  };
}

/**
 * Walk the real application's hierarchy, keeping package symlink paths intact.
 * A nearer package shadows the same package above it even when it has no docs.
 * The executable's own installation does not affect package selection.
 */
export function discoverManifests(project, outputDir = project) {
  const manifests = [];
  const instructionDir = realpathSync(outputDir);
  for (const { name, packageDir } of saltPackages(realpathSync(project))) {
    if (name !== "core" && !existsSync(path.join(packageDir, "docs"))) continue;
    manifests.push(readManifest(packageDir, name, instructionDir));
  }
  if (manifests.length === 0) {
    throw new Error(
      `No installed Salt documentation found for ${path.resolve(project)}. Install Salt packages with agent docs, or use --project to select the application that has them. Yarn Plug'n'Play requires nodeLinker: node-modules.`,
    );
  }
  return manifests;
}

export function upsertBlock(content, block) {
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const start = content.indexOf(BEGIN_MARKER);
  const end = content.indexOf(END_MARKER);
  if ((start === -1) !== (end === -1)) {
    throw new Error(
      `Found an incomplete Salt block. Restore both ${BEGIN_MARKER} and ${END_MARKER}, or remove them, then run again.`,
    );
  }
  // Never guess which instructions belong to Salt after a partial edit or merge.
  if (
    start > end ||
    start !== content.lastIndexOf(BEGIN_MARKER) ||
    end !== content.lastIndexOf(END_MARKER)
  ) {
    throw new Error(
      `Found ambiguous Salt markers. Keep just one ${BEGIN_MARKER} followed by one ${END_MARKER}, or remove the markers, then run again.`,
    );
  }
  const previous = end === -1 ? "" : content.slice(start, end);
  const next = typeof block === "function" ? block(previous) : block;
  const normalized = next.replace(/\n/g, eol);
  if (end !== -1) {
    return (
      content.slice(0, start) +
      normalized +
      content.slice(end + END_MARKER.length)
    );
  }
  if (content.trim() === "") return `${normalized}${eol}`;
  return `${content.trimEnd()}${eol}${eol}${normalized}${eol}`;
}

function copilotBlock(previous, { application, instructionsFile }) {
  // Use quoted paths so spaces and punctuation don't affect route matching.
  const quote = (value) => JSON.stringify(value).replaceAll("<", "\\u003c");
  const prefix = `- ${quote(application)}: `;
  const destination = quote(instructionsFile);
  const routes = previous
    .split(/\r?\n/)
    .filter((line) => line.startsWith('- "') && !line.startsWith(prefix));
  if (routes.some((line) => line.endsWith(`: ${destination}`))) {
    throw new Error(
      "Use a separate --dir for each Salt application so each AGENTS.md can index its own installed docs.",
    );
  }
  routes.push(`${prefix}${destination}`);
  return [
    BEGIN_MARKER,
    "",
    "## Salt Design System applications",
    "",
    "For Salt UI work, match the files you're editing to the most specific application folder below. Read its AGENTS.md for the Salt docs index and check command. All paths below are relative to the repository root. For work spanning applications, follow each application's own instructions.",
    "",
    ...routes.sort(compare),
    "",
    END_MARKER,
  ].join("\n");
}

export function withClaudeImport(content) {
  if (content.split(/\r?\n/).some((line) => line.trim() === CLAUDE_IMPORT)) {
    return content;
  }
  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  if (content.trim() === "") return `${CLAUDE_IMPORT}${eol}`;
  return `${content.trimEnd()}${eol}${eol}${CLAUDE_IMPORT}${eol}`;
}

const CHECK_COMMAND = "salt-ds check --script-project";
const SALT_CHECK_SCRIPT = "check:salt";
// Match known command forms, rather than mentions inside another command.
const RUNS_CHECK =
  /^(?:salt-ds|node\s+(?:[^\s]+[/\\])?salt-ds\.mjs|npx\s+(?:salt-ds|@salt-ds\/cli(?:@[^\s]+)?))\s+check(?:\s|$)/;
const LEGACY_CHECK = /^salt-ds check(?: --script-project)?$/;

// npm scripts commonly chain commands with &&. Hide quoted and escaped
// text first; an ampersand or CLI name there is not a shell command.
function checkState(script) {
  const unquoted = script.replace(
    /"(?:\\.|[^"\\])*"|'[^']*'|[\\^]./g,
    (literal) => "x".repeat(literal.length),
  );
  // Leave compound shell expressions alone. In particular, never replace a
  // check-looking suffix inside a comment or a conditional branch.
  if (/(?:^|\s)#|[\n\r"'(){}<>;|]/.test(unquoted)) return { ambiguous: true };
  const commands = unquoted.split("&&").map((command) => command.trim());
  if (commands.some((command) => command.includes("&")))
    return { ambiguous: true };
  return {
    runsCheck: commands.some(
      (command) =>
        RUNS_CHECK.test(command) &&
        !/(?:^|\s)(?:--help|-h)(?:\s|$)/.test(command),
    ),
    legacy:
      LEGACY_CHECK.test(commands.at(-1)) && script.trim() !== CHECK_COMMAND,
  };
}

function declares(manifest, name) {
  return ["dependencies", "devDependencies", "optionalDependencies"].some(
    (field) => manifest[field]?.[name],
  );
}

/** The package.json whose script --script updates, read and parsed. */
function readScriptTarget(project) {
  const file = path.join(project, "package.json");
  if (!existsSync(file)) {
    throw new Error(`--script needs a package.json in ${project}`);
  }
  const text = readFileSync(file, "utf8");
  try {
    return { file, text, manifest: JSON.parse(text) };
  } catch (error) {
    throw new Error(`Cannot read ${file}: ${error.message}`);
  }
}

/** Run Salt first so npm forwards trailing arguments to the original command. */
function addCheckToScript({ target, name, check: checkOnly, log }) {
  const { file, text, manifest } = target;
  const current = manifest.scripts?.[name];
  const { runsCheck, legacy } = current ? checkState(current) : {};
  if (runsCheck && !legacy) {
    log(`The ${name} script runs salt-ds check.`);
    return 0;
  }
  if (checkOnly) {
    log(`The ${name} script needs to run salt-ds check.`);
    return 1;
  }
  const original = legacy
    ? current
        .trim()
        .replace(/(?:^|\s*&&\s*)salt-ds check(?: --script-project)?\s*$/, "")
    : current;
  manifest.scripts = {
    ...manifest.scripts,
    [name]: original ? `${CHECK_COMMAND} && ${original}` : CHECK_COMMAND,
  };
  const indent = /^([ \t]+)"/m.exec(text)?.[1] ?? "  ";
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  writeFileSync(
    file,
    `${JSON.stringify(manifest, null, indent).replace(/\n/g, eol)}${eol}`,
  );
  log(
    `${current ? "Updated" : "Added"} the ${name} script to run salt-ds check.`,
  );
  if (!declares(manifest, "@salt-ds/cli")) {
    log(
      `Add @salt-ds/cli to devDependencies so the ${name} script can run salt-ds, for example with npm install --save-dev @salt-ds/cli.`,
    );
  }
  return 0;
}

function parseArguments(args) {
  const options = { check: false, claude: true };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--") continue;
    if (arg === "--check") options.check = true;
    else if (arg === "--no-claude") options.claude = false;
    else if (arg === "--copilot") options.copilot = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
    else if (/^--(?:dir|project|script)(?:=|$)/.test(arg)) {
      const [flag, ...inline] = arg.split("=");
      const value = inline.length > 0 ? inline.join("=") : args[++index];
      if (!value || value.startsWith("--")) {
        if (flag === "--script") throw new Error("--script requires a value");
        throw new Error(`${flag} requires a path\n\n${USAGE}`);
      }
      options[flag.slice(2)] = value;
    } else throw new Error(`Unknown argument: ${arg}\n\n${USAGE}`);
  }
  return options;
}

// A link to a file that init is about to create has no inode yet.
function destination(filePath, seen = new Set()) {
  if (seen.has(filePath)) throw new Error(`Circular link at ${filePath}`);
  seen.add(filePath);
  let target;
  try {
    target = readlinkSync(filePath);
  } catch {
    return realPath(filePath);
  }
  return destination(
    path.resolve(realPath(path.dirname(filePath)), target),
    seen,
  );
}

function sameFile(left, right) {
  try {
    const leftStat = statSync(left, { bigint: true });
    const rightStat = statSync(right, { bigint: true });
    if (
      leftStat.ino !== 0n &&
      leftStat.dev === rightStat.dev &&
      leftStat.ino === rightStat.ino
    ) {
      return true;
    }
    return realpathSync(left) === realpathSync(right);
  } catch {
    return destination(left) === destination(right);
  }
}

/** The repository holding the real folder `start`, or that folder itself. */
function repositoryRoot(start) {
  // A directory link can have different parents from its target. Copilot's
  // instructions belong to the repository that contains the target folder.
  const realStart = realpathSync(start);
  for (let current = realStart; ; current = path.dirname(current)) {
    const marker = path.join(current, ".git");
    try {
      const entry = statSync(marker);
      if (entry.isDirectory() && statSync(path.join(marker, "HEAD")).isFile()) {
        return current;
      }
      if (entry.isFile() && /^gitdir: \S/.test(readFileSync(marker, "utf8"))) {
        return current;
      }
    } catch (error) {
      if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
    }
    if (path.dirname(current) === current) return realStart;
  }
}

/** The salt-ds check command, when the installed packages ship its data. */
function coreCheck({ base, project, manifests }) {
  const core = manifests.find(({ name }) => name === "@salt-ds/core");
  // docsPath is relative to the instructions folder's real path.
  if (
    !core ||
    !existsSync(path.join(realpathSync(base), core.docsPath, CHECK_DATA_FILE))
  ) {
    return undefined;
  }
  // From the real folders, like the index's paths.
  return checkCommand({
    base: realpathSync(base),
    project: realpathSync(project),
  });
}

export function run(
  args,
  { log = console.log, cwd = process.cwd(), suggestScript = false } = {},
) {
  const options = parseArguments(args);
  if (options.help) {
    log(USAGE);
    return 0;
  }
  const project = path.resolve(cwd, options.project ?? options.dir ?? ".");
  const { script: scriptName, check: checkOnly } = options;
  // Validate the script target before writing any instruction files.
  const target = scriptName ? readScriptTarget(project) : undefined;
  if (target && scriptName !== SALT_CHECK_SCRIPT) {
    const scripts = target.manifest.scripts ?? {};
    if (
      typeof scripts[scriptName] !== "string" ||
      !scripts[scriptName].trim()
    ) {
      throw new Error(
        `No existing ${scriptName} script in ${target.file}. Use --script ${SALT_CHECK_SCRIPT} for a dedicated Salt check.`,
      );
    }
  }
  const current = target?.manifest.scripts?.[scriptName];
  if (typeof current === "string" && checkState(current).ambiguous) {
    throw new Error(
      `Cannot safely update the ${scriptName} script. Use --script ${SALT_CHECK_SCRIPT} for a dedicated Salt check.`,
    );
  }
  const code = writeInstructions(options, { log, cwd, project });
  if (target) {
    return Math.max(
      code,
      addCheckToScript({ target, name: scriptName, check: checkOnly, log }),
    );
  }
  if (suggestScript && !checkOnly) {
    log(
      "Use --script check:salt to create a dedicated check, or pass the name of an existing script to run Salt first.",
    );
  }
  return code;
}

function writeInstructions(options, { log, cwd, project }) {
  const dir = path.resolve(cwd, options.dir ?? project);
  requireDirectory(project, "--project");
  requireDirectory(dir, "--dir");
  const manifests = discoverManifests(project, dir);
  const block = agentsBlock({
    root: ".",
    lines: indexLines(manifests),
    guidance: guidancePages(manifests),
    check: coreCheck({ base: dir, project, manifests }),
  });
  // Files are named as paths from the current folder, where they're run,
  // between real folders. The file itself may be a link, so keep its name.
  const realCwd = realPath(cwd);
  const shown = (filePath) =>
    toPosix(
      path.relative(
        realCwd,
        path.join(realPath(path.dirname(filePath)), path.basename(filePath)),
      ),
    );
  const agentsPath = path.join(dir, "AGENTS.md");
  const agentsFile = shown(agentsPath);
  const updates = [
    {
      file: agentsFile,
      filePath: agentsPath,
      update: (content) => upsertBlock(content, block),
    },
  ];
  if (options.claude) {
    const claudePath = path.join(dir, "CLAUDE.md");
    updates.push({
      file: shown(claudePath),
      filePath: claudePath,
      update: withClaudeImport,
    });
  }
  if (options.copilot) {
    const repository = repositoryRoot(dir);
    const route = {
      application:
        toPosix(path.relative(repository, realpathSync(project))) || ".",
      instructionsFile: toPosix(
        path.relative(repository, path.join(realpathSync(dir), "AGENTS.md")),
      ),
    };
    const filePath = path.join(repository, COPILOT_INSTRUCTIONS);
    updates.push({
      file: shown(filePath),
      filePath,
      update: (content) => {
        if (
          path.basename(realPath(filePath)) === "AGENTS.md" ||
          sameFile(filePath, path.join(repository, "AGENTS.md"))
        ) {
          throw new Error(
            "Use a separate Copilot instructions file to point to another application's AGENTS.md.",
          );
        }
        return upsertBlock(content, (previous) =>
          copilotBlock(previous, route),
        );
      },
    });
  }
  // Read and validate every file before writing any of them.
  const planned = [];
  for (const { file, filePath, update } of updates) {
    // Claude and Copilot can share an instructions file. Apply both edits
    // to the same content and write the result once.
    const shared = planned.find(
      (entry) => entry.filePath && sameFile(entry.filePath, filePath),
    );
    try {
      if (shared?.filePath === agentsPath) {
        planned.push({ file, same: true });
      } else if (shared) {
        shared.next = update(shared.next);
      } else {
        const current = existsSync(filePath)
          ? readFileSync(filePath, "utf8")
          : "";
        planned.push({ file, filePath, current, next: update(current) });
      }
    } catch (error) {
      throw new Error(`${file}: ${error.message}`);
    }
  }

  let stale = false;
  for (const { file, filePath, current, next, same } of planned) {
    if (same) {
      log(`${file} is the same file as ${agentsFile}.`);
    } else if (next === current) {
      log(`${file} is up to date.`);
    } else {
      stale = true;
      if (options.check) {
        log(`${file} needs updating.`);
      } else {
        mkdirSync(path.dirname(filePath), { recursive: true });
        writeFileSync(filePath, next);
        log(`${current === "" ? "Created" : "Updated"} ${file}.`);
      }
    }
  }
  if (options.check && stale) {
    log("Run this command without --check to update them.");
    return 1;
  }
  return 0;
}
