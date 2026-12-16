import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { baselineSha, git } from "../../scripts/sourceBaseline.mjs";
import cases from "./cases.json" with { type: "json" };

// Freeze the harness and dependencies across tasks. Only the package under
// test gets historical sources, stories and tests. Never clone the answer key.
const harness = "f82b0fc2d96297a98d48e9904a9723f143b67b26";
const [id, ...extra] = process.argv.slice(2);
if (!Object.hasOwn(cases, id) || extra.length) {
  throw new Error(
    `Usage: node test/historical/prepare.mjs <${Object.keys(cases).join("|")}>`,
  );
}
const { fix, task } = cases[id];
const parent = baselineSha(`${fix}^`);
const pkg = id.startsWith("D") ? "date-adapters" : "core";
const paths = [`packages/${pkg}/src`];
if (git("ls-tree", parent, "--", `packages/${pkg}/stories`))
  paths.push(`packages/${pkg}/stories`);
const dir = mkdtempSync(path.join(tmpdir(), "salt-trial-"));
const local = (...args) => git("-C", dir, ...args).trim();

function extract(revision, files) {
  const archive = path.join(dir, "snapshot.tar");
  git("archive", "--format=tar", "--output", archive, revision, "--", ...files);
  execFileSync("tar", ["-xf", archive, "-C", dir]);
  rmSync(archive);
}

try {
  extract(harness, [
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
  extract(parent, paths);
  writeFileSync(path.join(dir, "TASK.md"), `# ${id}\n\n${task}\n`);
  local("init", "-q", "-b", "main");
  local("-c", "core.autocrlf=false", "add", "--force", ".");
  local(
    "-c",
    "user.name=Salt trial",
    "-c",
    "user.email=trial@example.invalid",
    "commit",
    "-qm",
    "Baseline",
  );
  local("switch", "-qc", "attempt");
  for (const file of paths) {
    assert.equal(
      local("rev-parse", `HEAD:${file}`),
      git("rev-parse", `${parent}:${file}`).trim(),
      file,
    );
  }

  const { packageManager } = JSON.parse(
    readFileSync(path.join(dir, "package.json"), "utf8"),
  );
  execFileSync(
    process.execPath,
    [
      `.yarn/releases/${packageManager.replace("@", "-")}.cjs`,
      "install",
      "--immutable",
      "--immutable-cache",
      "--mode=skip-build",
    ],
    {
      cwd: dir,
      env: {
        ...process.env,
        YARN_ENABLE_NETWORK: "0",
        YARN_CACHE_FOLDER: path.resolve(
          process.env.YARN_CACHE_FOLDER || ".yarn/cache",
        ),
      },
      stdio: ["ignore", process.stderr, process.stderr],
    },
  );
  assert.equal(local("status", "--porcelain", "--untracked-files=all"), "");
  console.log(dir);
} catch (error) {
  rmSync(dir, { recursive: true, force: true });
  throw error;
}
