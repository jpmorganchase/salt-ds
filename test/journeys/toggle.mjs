import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import path from "node:path";
import { candidateState } from "../../scripts/sourceBaseline.mjs";
import { sha256 } from "../../scripts/verify/integrity.mjs";
import { browserLaunchOptions } from "../browser/launch.mjs";
import { assignment, checkJourney, scenario } from "./evidence.mjs";

const print = (result) => console.log(JSON.stringify(result, null, 2));
const [command, ...args] = process.argv.slice(2);
const cli = "node test/journeys/toggle.mjs";
const usage = `Usage: ${cli} plan | run | probe <Secondary|Tertiary> <ArrowLeft|ArrowRight> | check <app|probe> <summary.json> <retained-digest>`;

function result(record, evidence, digest) {
  const { kind, choice } = record.scenario;
  return {
    task: record.assignment.task,
    head: record.assignment.head,
    command: record.command,
    expected: choice,
    before: record.before.states.returned.focus,
    after: record.after.states.returned.focus,
    [kind]: { status: "pass", evidence, digest },
  };
}

async function run(task, kind) {
  const spec = scenario(kind, args);
  const { chromium } = await import("playwright");
  const { playTable } = await import("./playTable.mjs");
  mkdirSync(".verification", { recursive: true });
  const dir = mkdtempSync(`.verification/table-${kind}-`);
  console.error("Local evidence", dir);
  const browser = await chromium.launch(
    browserLaunchOptions("chromium", false),
  );
  const record = {
    assignment: task,
    scenario: spec,
    args,
    command: [cli, command, ...args].join(" "),
    chromium: browser.version(),
  };
  try {
    record.before = await playTable(
      browser,
      path.join(dir, "before"),
      task.base,
      spec,
    );
    record.after = await playTable(
      browser,
      path.join(dir, "after"),
      task.head,
      spec,
    );
  } finally {
    await browser.close();
  }
  const file = path.join(dir, "summary.json");
  const bytes = `${JSON.stringify(record, null, 2)}\n`;
  writeFileSync(file, bytes, { flag: "wx" });
  const digest = sha256(bytes);
  checkJourney(file, digest, kind, task.head);
  print(result(record, file, digest));
}

if (command === "check" && args.length === 3) {
  const [kind, file, digest] = args;
  print(result(checkJourney(file, digest, kind), file, digest));
} else if (command === "plan" && args.length === 0) {
  const task = assignment(candidateState().head);
  print({
    ...task,
    component: "node scripts/task.mjs start test/tasks/table-variants.json",
    app: `${cli} run`,
    reviewer: {
      risk: "Arrow navigation moves focus independently of a controlled selection.",
      contract: "site/docs/components/toggle-button/accessibility.mdx",
      challenge:
        "Choose a variant and an arrow. Change the divider and reactivate the selection without moving focus. Check Shift+Tab against the keyboard contract.",
      probe: `${cli} probe <Secondary|Tertiary> <ArrowLeft|ArrowRight>`,
      report:
        "Give the command, expected focus, actual focus, trace paths and any untested concerns. No verified findings is valid.",
    },
  });
} else if (command === "run" || command === "probe") {
  await run(
    assignment(candidateState().head),
    command === "run" ? "app" : "probe",
  );
} else {
  throw new Error(usage);
}
