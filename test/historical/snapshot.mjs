import { execFileSync } from "node:child_process";
import { rmSync } from "node:fs";
import path from "node:path";
import { git } from "../../scripts/sourceBaseline.mjs";

// Freeze the harness and dependencies across tasks. Only the package under
// test gets historical sources, stories and tests. Never clone the answer key.
export const harness = "f82b0fc2d96297a98d48e9904a9723f143b67b26";

export function packageName(id) {
  return id.startsWith("D") ? "date-adapters" : "core";
}

export function packagePaths(id, parent) {
  const pkg = packageName(id);
  const paths = [`packages/${pkg}/src`];
  if (git("ls-tree", parent, "--", `packages/${pkg}/stories`))
    paths.push(`packages/${pkg}/stories`);
  return paths;
}

export function extract(dir, revision, files) {
  const archive = path.join(dir, "snapshot.tar");
  git("archive", "--format=tar", "--output", archive, revision, "--", ...files);
  execFileSync("tar", ["-xf", archive, "-C", dir]);
  rmSync(archive);
}

export function snapshot(dir, id, revision) {
  const pkg = packageName(id);
  extract(dir, harness, [
    ".",
    ...[
      `packages/${pkg}/src`,
      `packages/${pkg}/stories`,
      ".changeset/*.md",
      "**/CHANGELOG.md",
      "salt-workflow-plan.md",
      "CONTRIBUTING.md",
      "site/docs",
      "site/public",
    ].map((file) => `:(exclude)${file}`),
  ]);
  extract(dir, revision, packagePaths(id, revision));
}
