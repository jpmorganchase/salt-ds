import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { baselineSha, git } from "../../scripts/sourceBaseline.mjs";
import cases from "./cases.json" with { type: "json" };

import { extract, packagePaths, snapshot } from "./snapshot.mjs";

const [id, ...extra] = process.argv.slice(2);
if (!Object.hasOwn(cases, id) || extra.length) {
  throw new Error(
    `Usage: node test/historical/prepare.mjs <${Object.keys(cases).join("|")}>`,
  );
}
const { fix, task, unscoredDocs = [] } = cases[id];
const parent = baselineSha(`${fix}^`);
const paths = packagePaths(id, parent);
const dir = mkdtempSync(path.join(tmpdir(), "salt-trial-"));
const local = (...args) => git("-C", dir, ...args).trim();

try {
  snapshot(dir, id, parent);
  // Give writers the current entry points and the contract that accompanied
  // the old code. Keep these additions out of all three evaluator phases.
  extract(dir, parent, ["site/docs/components"]);
  extract(dir, "HEAD", [
    "AGENTS.md",
    "CLAUDE.md",
    "CONTRIBUTING.md",
    "scripts/browserTrace.mjs",
    "scripts/sourceBaseline.mjs",
    "scripts/verify/doctor.mjs",
    "scripts/verify/integrity.mjs",
    "scripts/verify/runtime.mjs",
    "scripts/verify/unitReplay.mjs",
    "test/browser/setup.ts",
  ]);
  const scope = unscoredDocs.length
    ? `You may also edit ${unscoredDocs.join(", ")} for separate review.`
    : "Documentation is read-only for this assignment.";
  writeFileSync(path.join(dir, "TASK.md"), `# ${id}\n\n${task}\n\n${scope}\n`);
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
  for (const file of [...paths, ...unscoredDocs]) {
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
