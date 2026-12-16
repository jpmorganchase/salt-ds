import { execFileSync } from "node:child_process";
import path from "node:path";

export function git(...args) {
  // A partial clone must not contact a remote to fill a missing baseline.
  return execFileSync("git", args, {
    encoding: "utf8",
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
}

export function baselineSha(ref) {
  try {
    return git(
      "rev-parse",
      "--quiet",
      "--verify",
      "--end-of-options",
      `${ref}^{commit}`,
    ).trim();
  } catch (error) {
    if (error.status === 1) {
      throw new Error(
        `Baseline "${ref}" is unavailable. Use a local commit or ref.`,
      );
    }
    throw error;
  }
}

export function extractPackageSources(root, sha) {
  const archive = path.join(root, "source.tar");
  git(
    "archive",
    "--format=tar",
    "--output",
    archive,
    sha,
    "packages/*/src/*",
    ":(exclude)packages/*/src/__tests__/*",
  );
  execFileSync("tar", ["-xf", archive, "-C", root]);
}
