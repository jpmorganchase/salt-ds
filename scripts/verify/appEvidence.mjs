import assert from "node:assert/strict";
import { lstatSync, readFileSync } from "node:fs";
import path from "node:path";
import { checkDigest } from "./integrity.mjs";
import { checkRuntime } from "./runtime.mjs";

function readEvidence(file, digest) {
  assert.ok(lstatSync(file).isFile(), "Expected a regular file");
  const bytes = readFileSync(file);
  checkDigest(digest, bytes);
  return bytes;
}

// The maintainer supplies the summary path and digest. The summary may only
// name a sibling artifact. Never navigate to the route or run a recorded command.
export function checkAppEvidence(decision, record, environment) {
  const { status, evidence, digest } = decision;
  assert.equal(status, "pass", "App decision must pass");
  assert.doesNotMatch(
    evidence,
    /^(?:[a-z][a-z\d+.-]*:\/\/|[\\/]{2})/i,
    "Expected a local app summary",
  );
  const summary = JSON.parse(readEvidence(evidence, digest));
  assert.equal(summary.version, 1, "Unknown app evidence version");
  assert.equal(summary.status, "pass", "App observation failed");
  assert.equal(summary.task, record.task, "Wrong app task");
  assert.equal(summary.base, record.base, "Wrong app baseline");
  assert.equal(summary.head, record.head, "Stale app candidate");
  assert.match(
    summary.criteriaDigest,
    /^[a-f0-9]{64}$/,
    "Missing criteria digest",
  );
  assert.equal(
    summary.criteriaDigest,
    record.criteriaDigest,
    "Wrong app criteria",
  );
  assert.equal(summary.loadedSaltSha, record.head, "Wrong Salt build in app");
  assert.deepEqual(summary.app, environment.app, "Wrong app or route");
  checkRuntime(summary.runtime, environment, "App observation");

  const { file, sha256 } = summary.artifact ?? {};
  assert.match(file, /^[\w-][\w.-]*\.(log|png|zip)$/, "Invalid artifact file");
  const bytes = readEvidence(path.join(path.dirname(evidence), file), sha256);
  if (file.endsWith(".log")) {
    assert.ok(bytes.toString().trim(), "Empty app log");
  } else {
    const magic = file.endsWith(".png") ? "89504e470d0a1a0a" : "504b0304";
    assert.ok(
      bytes.subarray(0, 8).toString("hex").startsWith(magic),
      "Invalid app artifact",
    );
  }
}
