import { existsSync } from "node:fs";
import path from "node:path";
import {
  browserTestFiles,
  minimumReact,
} from "../../test/browser/componentTests.mjs";
import {
  candidateState,
  baselineSha as commit,
  git,
} from "../sourceBaseline.mjs";
import { checkRuntime } from "./runtime.mjs";

export function changes(ref) {
  const { head, dirty } = candidateState();
  if (ref === undefined) {
    const refs = git(
      "for-each-ref",
      "--format=%(refname)",
      "refs/remotes/origin/main",
      "refs/heads/main",
    ).split("\n");
    ref =
      refs.find((name) => name.startsWith("refs/remotes/")) ??
      refs.find(Boolean);
  }
  const base = ref ? git("merge-base", head, commit(ref)).trim() : null;
  const files = [
    git("diff", "--name-only", "--no-renames", "-z", base ?? head, "--"),
    git("ls-files", "-z", "--others", "--exclude-standard"),
  ].flatMap((list) => list.split("\0").filter(Boolean));
  return { head, base, dirty, changedFiles: [...new Set(files)].sort() };
}

const source = /^packages\/([^/]+)\/src\/(?!__tests__\/)/;
export function sourcePackages(files) {
  return [
    ...new Set(
      files.flatMap((file) => {
        const pkg = source.exec(file)?.[1];
        return pkg && !file.endsWith(".md") ? [`@salt-ds/${pkg}`] : [];
      }),
    ),
  ].sort();
}

export async function plan({ base, changedFiles }, full = false) {
  const packages = sourcePackages(changedFiles);
  const code = changedFiles.filter(
    (file) =>
      !/\.md$|^\.changeset\/|^\.github\/|\.spec\.[cm]?[jt]sx?$|^scripts\/__tests__\//.test(
        file,
      ),
  );
  if (!full && base && !code.length)
    return {
      packages,
      compatibility: false,
      browser: "skip",
      reason: "No browser inputs changed",
    };
  const tests = browserTestFiles();
  const all = (reason) => ({
    packages,
    compatibility: true,
    browser: "all",
    files: tests,
    reason,
  });
  if (full || !base)
    return all(full ? "Full run requested" : "No local main branch");
  for (const file of code) {
    if (
      !existsSync(file) ||
      !(
        tests.includes(file) ||
        /^packages\/(core|lab|date-components)\/(src|stories)\/[^/]+\/(?!index\.)[^/]+\.tsx?$/.test(
          file,
        )
      )
    ) {
      return all(`Shared, removed or unmapped input: ${file}`);
    }
  }
  const inputs = code.filter((file) => !tests.includes(file));
  let selected = [];
  if (inputs.length) {
    if (!existsSync("node_modules/typescript/package.json"))
      return all("TypeScript unavailable");
    const { affectedTests } = await import("./affected.mjs");
    selected = affectedTests(inputs, tests);
    if (!selected) return all("Shared or untested dependency");
  }
  const files = [
    ...new Set([...selected, ...code.filter((file) => tests.includes(file))]),
  ].sort();
  return {
    packages,
    compatibility: packages.length > 0,
    browser: "selected",
    files,
    reason: "Changed tests and transitive imports",
  };
}

// Long-lived local browsers can disconnect before the last files execute.
// Keep the three-way split for smaller projects and restart more often as
// the suite grows. CI controls its own matrix independently.
// Full runs use Vitest's own discovery, independent of the expected file list.
export function browserRuns({ browser, files }) {
  if (browser === "selected") return [files];
  if (files.length < 3) return [[]];
  const count = Math.max(3, Math.ceil(files.length / 24));
  return Array.from({ length: count }, (_, index) => [
    `--shard=${index + 1}/${count}`,
  ]);
}

// Require a passing test in every expected file. Pass the React major under
// test to allow suites that skip themselves on older React.
export function verifyBrowserResults(results, files, { react, runtime } = {}) {
  const reports = Array.isArray(results) ? results : [results];
  if (!reports.some(({ numPassedTests }) => numPassedTests > 0))
    throw new Error("No browser tests passed");
  const executed = new Set();
  for (const { testResults } of reports) {
    for (const { name, assertionResults } of testResults) {
      for (const test of assertionResults) {
        if (test.status !== "passed") continue;
        if (runtime) checkRuntime(test.meta?.salt, runtime, name);
        executed.add(path.resolve(name));
      }
    }
  }
  for (const file of files) {
    if (minimumReact[file] > react) continue;
    if (!executed.has(path.resolve(file)))
      throw new Error(`No browser tests passed in ${file}`);
  }
}
