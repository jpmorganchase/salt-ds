import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { checkDigest, sha256 } from "./integrity.mjs";

// Only the runner's reports, traces, logs and installed React metadata travel.
// Read the assignment and test again from the operator's candidate checkout.
export function artifactPath(file) {
  if (file === "node_modules/react/package.json") return "react.json";
  assert.match(file, /^(?:\.verification\/run[\w-]*|\.vitest\/r[\w-]*)\//);
  assert.ok(!file.includes("\\") && path.posix.normalize(file) === file);
  return file;
}

export function checkHost(hosted) {
  assert.match(hosted.repository, /^[\w.-]+\/[\w.-]+$/);
  assert.match(hosted.runId, /^[1-9]\d*$/);
  assert.match(hosted.attempt, /^[1-9]\d*$/);
  assert.ok(path.posix.isAbsolute(hosted.workspace));
  assert.equal(path.posix.resolve(hosted.workspace), hosted.workspace);
}

export function bundle(record, criteriaFile, outputDir, hosted) {
  checkHost(hosted);
  const source = (file) => readFileSync(path.join(hosted.workspace, file));
  const criteria = source(criteriaFile);
  checkDigest(record.criteriaDigest, criteria);
  const { file: test } = JSON.parse(criteria);
  mkdirSync(outputDir);
  for (const [file, digest] of Object.entries(record.hashes)) {
    if (file === criteriaFile || file === test) continue;
    const dest = path.join(outputDir, artifactPath(file));
    const data = source(file);
    checkDigest(digest, data);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, data, { flag: "wx" });
  }
  const bytes = `${JSON.stringify({ ...record, hosted }, null, 2)}\n`;
  writeFileSync(path.join(outputDir, "record.json"), bytes, { flag: "wx" });
  return sha256(bytes);
}

// Do not rewrite evidence on disk. Only map exact runner paths from the
// archived JSON reports to the corresponding files in the clean checkout.
export function rebaseSuite(suite, workspace) {
  const relative = path.posix.relative(workspace, suite.name);
  assert.ok(
    !relative.startsWith("../") &&
      !relative.includes("\\") &&
      path.posix.join(workspace, relative) === suite.name,
    "Unexpected runner suite path",
  );
  suite.name = path.resolve(relative);
}
