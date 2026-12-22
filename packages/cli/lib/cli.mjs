// salt-ds: sets up coding agents with an application's installed Salt docs,
// and checks Salt code against them. What it reads, the docs and check data,
// ships in each installed Salt package, so it matches the installed versions.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { run as init } from "./agents-md.mjs";
import { run as check } from "./salt-check.mjs";

const USAGE = `Usage: salt-ds <command> [options]

Commands:
  init    Add an index of your installed Salt docs to AGENTS.md, import it from
          CLAUDE.md, and with --copilot link it from Copilot's instructions
  check   Check Salt tokens, props and component parts against the installed docs

Both use the Salt packages installed for the application: the current folder,
or --project. Run "salt-ds <command> --help" for a command's options.`;

export async function run(
  args,
  { log = console.log, cwd = process.cwd() } = {},
) {
  const [command, ...rest] = args;
  if (command === "--version" || command === "-v") {
    const manifest = fileURLToPath(new URL("../package.json", import.meta.url));
    log(JSON.parse(readFileSync(manifest, "utf8")).version);
    return 0;
  }
  if (!command || command === "--help" || command === "-h") {
    log(USAGE);
    return command ? 0 : 2;
  }
  if (command === "init") {
    try {
      return init(rest, { log, cwd, suggestScript: true });
    } catch (error) {
      // init reports bad arguments and missing or broken docs as plain Errors.
      // Anything else is a bug, so it keeps its type and stack.
      if (error.constructor !== Error) throw error;
      log(`salt-ds: ${error.message}`);
      return 2;
    }
  }
  if (command === "check") return check(rest, { log, cwd });
  log(`salt-ds: Unknown command: ${command}\n\n${USAGE}`);
  return 2;
}
