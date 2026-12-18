import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { isCI } from "ci-info";
import { version } from "react";
import { componentTestFiles } from "../test/browser/componentTests.mjs";
import { checkOutcome, traceComponents } from "./browserTrace.mjs";
import {
  assertSameCandidate,
  baselineSha,
  candidateState,
  prepareComponentBaseline,
} from "./sourceBaseline.mjs";
import { hashFile } from "./verify/integrity.mjs";

const usage =
  "Usage: yarn test:components:investigate <file.browser.test.tsx> <name-pattern> [--before <ref>] [--after <ref>] [--expect-failure <before assertion text>]";

export function investigation(args) {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      before: { type: "string" },
      after: { type: "string" },
      "expect-failure": { type: "string" },
    },
  });
  const [input, pattern] = positionals;
  const file = path
    .relative(process.cwd(), input ?? "")
    .split(path.sep)
    .join("/");
  const message = values["expect-failure"];
  assert.ok(
    positionals.length === 2 &&
      pattern.trim() &&
      componentTestFiles().includes(file),
    usage,
  );
  for (const ref of [values.before, values.after]) {
    assert.ok(ref === undefined || ref.trim(), usage);
  }
  assert.ok(message === undefined || (values.before && message.trim()), usage);
  const before =
    values.before === undefined ? null : baselineSha(values.before);
  const after = values.after === undefined ? null : baselineSha(values.after);
  assert.ok(!before || before !== after, "Select two different revisions");
  return { file, pattern, before, after, message };
}

export function keyboardOutcome(
  run,
  { file, phase, timeline, exitCode, failure },
) {
  const result = checkOutcome(run, file, exitCode ?? 0, failure, phase);
  assert.ok(
    timeline?.some((e) => e.event === "keydown" && e.trusted),
    "No browser keyboard input observed",
  );
  return result;
}

async function investigate({ file, pattern, before, after, message }) {
  assert.ok(!isCI, "Use CI=false for source comparisons.");
  const workspace = candidateState();
  const testSha256 = hashFile(file);
  mkdirSync(".vitest", { recursive: true });
  const dir = mkdtempSync(path.resolve(".vitest/k-"));
  console.log("Keyboard evidence:", dir);

  async function capture(phase, revision, failure) {
    const output = path.join(dir, phase);
    const root = revision ? path.join(output, "source") : process.cwd();
    console.log(phase, revision ?? "working tree");
    let timeline;
    async function recordKeyboard({ iframe }, events) {
      assert.ok(!timeline, "Select exactly one active test");
      timeline = events;
      writeFileSync(
        path.join(output, "events.json"),
        `${JSON.stringify(events, null, 2)}\n`,
      );
      await iframe.locator("body").screenshot({
        path: path.join(output, "end.png"),
        animations: "disabled",
      });
    }

    try {
      if (revision) {
        mkdirSync(root, { recursive: true });
        // Current Storybook setup can require CSS absent in older releases.
        prepareComponentBaseline(root, revision, { workspaceTheme: true });
      }
      assert.equal(
        hashFile(path.join(root, file)),
        testSha256,
        "Test changed before replay",
      );
      const run = await traceComponents(
        file,
        pattern,
        output,
        root,
        recordKeyboard,
      );
      const result = keyboardOutcome(run, {
        file,
        phase,
        timeline,
        exitCode: process.exitCode,
        failure,
      });
      assert.equal(
        hashFile(path.join(root, file)),
        testSha256,
        "Test changed during replay",
      );
      const events = `${phase}/events.json`;
      const screenshot = `${phase}/end.png`;
      const hashes = Object.fromEntries(
        [events, screenshot, result.trace, `${phase}/results.json`].map((f) => [
          f,
          hashFile(path.join(dir, f)),
        ]),
      );
      console.log(
        timeline
          .map(
            ({ key, event, target }) =>
              key ?? `${event} ${target.role} ${target.name}`,
          )
          .join(" → "),
      );
      return {
        revision: revision ?? "working tree",
        ...result,
        events,
        screenshot,
        hashes,
      };
    } finally {
      if (revision) rmSync(root, { recursive: true, force: true });
    }
  }

  const first = before ? await capture("before", before, message) : undefined;
  if (first?.status === "failed") process.exitCode = 0;
  const last = await capture("after", after);
  if (first) assert.equal(first.name, last.name, "Different tests ran");
  assert.equal(hashFile(file), testSha256, "Workspace test changed");
  assertSameCandidate(workspace);
  const summary = {
    workspace,
    file,
    testSha256,
    pattern,
    message,
    react: version,
    browser: process.env.TEST_BROWSER ?? "chromium",
    theme: "workspace",
    before: first,
    after: last,
  };
  const output = path.join(dir, "summary.json");
  writeFileSync(output, `${JSON.stringify(summary, null, 2)}\n`);
  console.log("Keyboard investigation complete:", output);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === "--help") console.log(usage);
  else await investigate(investigation(process.argv.slice(2)));
}
