import { existsSync, globSync, statSync } from "node:fs";
import path from "node:path";
import { componentTestFiles } from "../../test/browser/componentTests.mjs";
import { baselineSha as commit, git } from "../sourceBaseline.mjs";

export function changes(ref) {
  const head = commit("HEAD");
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
  // A dirty tree means the results describe uncommitted edits, not HEAD.
  const dirty = Boolean(git("status", "--porcelain").trim());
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
  const tests = [
    ...componentTestFiles(),
    ...globSync("test/browser/**/*.browser.test.tsx", {
      exclude: ["**/__traces__/**"],
    })
      .filter((file) => statSync(file).isFile())
      .map((file) => file.replaceAll("\\", "/")),
  ].sort();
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

// Match CI's three shards to bound the lifetime of each browser process.
// Full runs use Vitest's own discovery, independent of the expected file list.
export function browserRuns({ browser, files }) {
  if (browser === "selected") return [files];
  if (files.length < 3) return [[]];
  return [["--shard=1/3"], ["--shard=2/3"], ["--shard=3/3"]];
}

export function verifyBrowserResults(results, files) {
  const reports = Array.isArray(results) ? results : [results];
  if (!reports.some(({ numPassedTests }) => numPassedTests > 0))
    throw new Error("No browser tests passed");
  const executed = new Set(
    reports
      .flatMap(({ testResults }) => testResults)
      .filter(({ assertionResults }) =>
        assertionResults.some(({ status }) => status === "passed"),
      )
      .map(({ name }) => path.resolve(name)),
  );
  for (const file of files) {
    if (!executed.has(path.resolve(file)))
      throw new Error(`No browser tests passed in ${file}`);
  }
}
