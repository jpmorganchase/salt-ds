import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { lstatSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

export function sha256(data) {
  return createHash("sha256").update(data).digest("hex");
}

export function checkDigest(digest, data) {
  assert.equal(sha256(data), digest, "Evidence digest mismatch");
}

export function hashFile(file) {
  assert.ok(lstatSync(file).isFile(), `Expected a regular file: ${file}`);
  return sha256(readFileSync(file));
}

export function inventory(dir) {
  assert.ok(lstatSync(dir).isDirectory(), `Expected a directory: ${dir}`);
  return Object.fromEntries(
    readdirSync(dir, { recursive: true })
      .sort()
      .flatMap((name) => {
        const file = path.join(dir, name);
        return lstatSync(file).isDirectory()
          ? []
          : [[name.split(path.sep).join("/"), hashFile(file)]];
      }),
  );
}
