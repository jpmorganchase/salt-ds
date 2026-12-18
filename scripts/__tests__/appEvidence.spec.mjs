import {
  mkdtempSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { checkAppEvidence } from "../verify/appEvidence.mjs";
import { sha256 } from "../verify/integrity.mjs";

const record = {
  task: "DEMO-421",
  base: "a".repeat(40),
  head: "b".repeat(40),
  criteriaDigest: sha256('{"target":"Menu > restores focus"}'),
};
const runtime = { browser: "webkit", react: "18.3.1" };
const app = { name: "Example", route: "/menu" };
const environment = { ...runtime, app };

function fixture(onTestFinished, file = "focus.log", data = "Focus restored") {
  const dir = mkdtempSync(path.join(tmpdir(), "salt-app-"));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  const evidence = path.join(dir, "summary.json");
  const asset = path.join(dir, file);
  writeFileSync(asset, data);
  const summary = {
    version: 1,
    ...record,
    status: "pass",
    runtime,
    app,
    loadedSaltSha: record.head,
    artifact: { file, sha256: sha256(data) },
  };
  function save(fields = {}) {
    const bytes = JSON.stringify({ ...summary, ...fields });
    writeFileSync(evidence, bytes);
    return { evidence, status: "pass", digest: sha256(bytes) };
  }
  return { asset, save, summary };
}

const check = (decision) => checkAppEvidence(decision, record, environment);

it("accepts a matching observation with a local log, trace or screenshot", ({
  onTestFinished,
}) => {
  for (const [file, data] of [
    ["focus.log", "Focus restored"],
    ["app.trace.zip", "PK\x03\x04trace"],
    ["focus.png", Buffer.from("89504e470d0a1a0a00", "hex")],
  ]) {
    const { save } = fixture(onTestFinished, file, data);
    expect(() => check(save())).not.toThrow();
  }
});

it("rejects an observation for another target on the same commit", ({
  onTestFinished,
}) => {
  const { save } = fixture(onTestFinished);
  const updated = {
    ...record,
    criteriaDigest: sha256('{"target":"Menu > moves focus"}'),
  };
  expect(() => checkAppEvidence(save(), updated, environment)).toThrow(
    /criteria/,
  );
});

it("rejects a mismatched observation even with an updated digest", ({
  onTestFinished,
}) => {
  const { save } = fixture(onTestFinished);
  for (const change of [
    { version: 2 },
    { task: "DEMO-422" },
    { criteriaDigest: undefined },
    { base: record.head },
    { head: record.base },
    { loadedSaltSha: record.base },
    { loadedSaltSha: undefined },
    { status: "fail" },
    { runtime: { ...runtime, browser: "chromium" } },
    { runtime: { ...runtime, react: "18.3.0" } },
    { app: { ...app, name: "Other" } },
    { app: { ...app, route: "/" } },
    { artifact: undefined },
  ]) {
    expect(() => check(save(change)), JSON.stringify(change)).toThrow();
  }
});

it("rechecks both the retained summary digest and the artifact bytes", ({
  onTestFinished,
}) => {
  const { save, asset } = fixture(onTestFinished);
  const decision = save();
  expect(() => check({ ...decision, status: "pending" })).toThrow();
  expect(() => check({ ...decision, digest: undefined })).toThrow();
  writeFileSync(decision.evidence, "it passed");
  expect(() => check(decision)).toThrow(/digest mismatch/);
  expect(() => check({ ...decision, digest: sha256("it passed") })).toThrow();
  save();
  writeFileSync(asset, "Changed");
  expect(() => check(decision)).toThrow(/digest mismatch/);
  unlinkSync(asset);
  expect(() => check(decision)).toThrow();
});

it("requires a local summary and refuses symbolic links", ({
  onTestFinished,
}) => {
  const { save, asset } = fixture(onTestFinished);
  const decision = save();
  for (const evidence of ["https://a/b.json", "//server/b.json"]) {
    expect(() => check({ ...decision, evidence })).toThrow(/local app summary/);
  }
  unlinkSync(decision.evidence);
  expect(() => check(decision)).toThrow();
  symlinkSync(asset, decision.evidence);
  expect(() => check(decision)).toThrow(/regular file/);
});

it("only reads a regular sibling artifact", ({ onTestFinished }) => {
  const { save, asset, summary } = fixture(onTestFinished);
  for (const file of [
    asset,
    "../focus.log",
    "..\\focus.log",
    "https://a/b.log",
  ]) {
    const decision = save({ artifact: { ...summary.artifact, file } });
    expect(() => check(decision)).toThrow(/artifact file/);
  }
  const decision = save();
  unlinkSync(asset);
  symlinkSync(decision.evidence, asset);
  expect(() => check(decision)).toThrow(/regular file/);
});

it("rejects empty logs and mislabeled artifacts even with matching hashes", ({
  onTestFinished,
}) => {
  for (const [file, data] of [
    ["focus.log", ""],
    ["focus.log", " \n"],
    ["focus.png", "passed"],
    ["trace.zip", "passed"],
    ["run.sh", "passed"],
  ]) {
    const { save } = fixture(onTestFinished, file, data);
    expect(() => check(save())).toThrow();
  }
});
