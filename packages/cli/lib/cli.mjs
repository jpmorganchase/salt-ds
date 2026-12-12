// salt-ds: sets up coding agents with an application's installed Salt docs,
// and checks Salt code against them. What it reads, the docs and check data,
// ships in each installed Salt package, so it matches the installed versions.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { run as init } from "./agents-md.mjs";
import { run as check } from "./salt-check.mjs";

const CHECK_COMMAND = "salt-ds check --script-project";
const SALT_CHECK_SCRIPT = "check:salt";
// Match known command forms, rather than mentions inside another command.
const RUNS_CHECK =
  /^(?:salt-ds|node\s+(?:[^\s]+[/\\])?salt-ds\.mjs|npx\s+(?:salt-ds|@salt-ds\/cli(?:@[^\s]+)?))\s+check(?:\s|$)/;
const LEGACY_CHECK = /^salt-ds check\s*$/;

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
    legacy: LEGACY_CHECK.test(commands.at(-1)),
  };
}

const USAGE = `Usage: salt-ds <command> [options]

Commands:
  init    Add an index of your installed Salt docs to AGENTS.md, import it from
          CLAUDE.md, and with --copilot link it from Copilot's instructions
  check   Check Salt tokens, props and component parts against the installed docs

Both use the Salt packages installed for the application: the current folder,
or --project. Run "salt-ds <command> --help" for a command's options.`;

class UsageError extends Error {}

/** The value of `--name <value>` or `--name=<value>`, and the other args. */
function takeOption(args, name) {
  const rest = [];
  let value;
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === `--${name}`) {
      value = args[index + 1];
      if (!value || value.startsWith("--")) {
        throw new UsageError(`--${name} requires a value`);
      }
      index += 1;
    } else if (arg.startsWith(`--${name}=`)) {
      value = arg.slice(name.length + 3);
    } else {
      rest.push(arg);
    }
  }
  return { value, rest };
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
    throw new UsageError(`--script needs a package.json in ${project}`);
  }
  const text = readFileSync(file, "utf8");
  try {
    return { file, text, manifest: JSON.parse(text) };
  } catch (error) {
    throw new UsageError(`Cannot read ${file}: ${error.message}`);
  }
}

/** Makes the package.json script `name` end by running salt-ds check. */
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
  manifest.scripts = {
    ...manifest.scripts,
    // npm, Yarn and pnpm expose the running package's manifest independently
    // of shell directory changes. Parentheses alone do not isolate cwd in cmd.
    [name]: legacy
      ? current.replace(/salt-ds check\s*$/, CHECK_COMMAND)
      : current
        ? `${current} && ${CHECK_COMMAND}`
        : CHECK_COMMAND,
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

function runInit(args, { log, cwd }) {
  const { value: scriptName, rest } = takeOption(args, "script");
  const help = rest.includes("--help") || rest.includes("-h");
  // The application whose package.json to update, as init selects it, read
  // before init writes anything so an invalid script target changes nothing.
  const { value: project = takeOption(rest, "dir").value ?? "." } = takeOption(
    rest,
    "project",
  );
  const target =
    scriptName && !help
      ? readScriptTarget(path.resolve(cwd, project))
      : undefined;
  if (target && scriptName !== SALT_CHECK_SCRIPT) {
    const scripts = target.manifest.scripts ?? {};
    if (
      typeof scripts[scriptName] !== "string" ||
      !scripts[scriptName].trim()
    ) {
      throw new UsageError(
        `No existing ${scriptName} script in ${target.file}. Use --script ${SALT_CHECK_SCRIPT} for a dedicated Salt check.`,
      );
    }
  }
  const current = target?.manifest.scripts?.[scriptName];
  if (typeof current === "string" && checkState(current).ambiguous) {
    throw new UsageError(
      `Cannot safely update the ${scriptName} script. Use --script ${SALT_CHECK_SCRIPT} for a dedicated Salt check.`,
    );
  }
  let code;
  try {
    code = init(rest, { log, cwd });
  } catch (error) {
    // init reports bad arguments and missing or broken docs as plain Errors.
    // Anything else is a bug, so it keeps its type and stack.
    if (error.constructor !== Error) throw error;
    throw new UsageError(error.message);
  }
  if (help) return code;
  const checkOnly = rest.includes("--check");
  if (target) {
    return Math.max(
      code,
      addCheckToScript({ target, name: scriptName, check: checkOnly, log }),
    );
  }
  if (!checkOnly) {
    log(
      "Use --script check:salt to create a dedicated check, or pass the name of an existing script to append the Salt check.",
    );
  }
  return code;
}

export async function run(
  args,
  { log = console.log, cwd = process.cwd() } = {},
) {
  try {
    const [command, ...rest] = args;
    if (command === "--version" || command === "-v") {
      const manifest = fileURLToPath(
        new URL("../package.json", import.meta.url),
      );
      log(JSON.parse(readFileSync(manifest, "utf8")).version);
      return 0;
    }
    if (!command || command === "--help" || command === "-h") {
      log(USAGE);
      return command ? 0 : 2;
    }
    if (command === "init") return runInit(rest, { log, cwd });
    if (command === "check") return check(rest, { log, cwd });
    throw new UsageError(`Unknown command: ${command}\n\n${USAGE}`);
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    log(`salt-ds: ${error.message}`);
    return 2;
  }
}
