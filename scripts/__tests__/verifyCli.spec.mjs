import { mkdirSync, readFileSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";
import { gitFixture } from "./gitFixture.mjs";

const cli = fileURLToPath(new URL("../verify.mjs", import.meta.url));
async function fixture(onTestFinished) {
  const { cwd, git, write, commit, opts } = await gitFixture(onTestFinished);
  write("package.json", JSON.stringify({ packageManager: "yarn@4.19.0" }));
  write("old.md", "old");
  await commit();
  const run = (...args) => execa(process.execPath, [cli, ...args], opts);
  const report = () =>
    JSON.parse(
      readFileSync(path.join(cwd, ".verification", "report.json"), "utf8"),
    );
  return { cwd, git, commit, write, run, report };
}

it("plans committed, staged, unstaged and untracked changes from a local Git base without fetching", async ({
  onTestFinished,
}) => {
  const { cwd, git, commit, write, run, report } =
    await fixture(onTestFinished);
  await git("switch", "-c", "topic");
  write("committed.md", "committed");
  await commit();
  renameSync(path.join(cwd, "old.md"), path.join(cwd, "moved.md"));
  await git("add", "-A");
  write(
    "package.json",
    JSON.stringify({ packageManager: "yarn@4.19.0", private: true }),
  );
  write("new issue.md", "untracked");
  const { stdout } = await run("--plan");
  const plan = JSON.parse(stdout);
  expect(plan.verificationReview).toEqual({
    status: "required",
    files: ["package.json"],
  });
  expect(plan.changedFiles).toEqual([
    "committed.md",
    "moved.md",
    "new issue.md",
    "old.md",
    "package.json",
  ]);
  await expect(run("--base", "missing")).rejects.toThrow(/unavailable/);
  expect(report()).toMatchObject({ status: "fail", checks: [] });
}, 20000);

it("marks new files dirty even when Git hides them from status", async ({
  onTestFinished,
}) => {
  const { git, write, run } = await fixture(onTestFinished);
  await git("config", "status.showUntrackedFiles", "no");
  write("new file.md", "untracked");
  const { stdout } = await run("--plan", "--base", "HEAD");
  expect(JSON.parse(stdout)).toMatchObject({
    dirty: true,
    changedFiles: ["new file.md"],
    verificationReview: { status: "unchanged", files: [] },
  });
});

it.for([
  [
    "tracked edit",
    'require("node:fs").writeFileSync("old.md", "edited")',
    true,
  ],
  [
    "new HEAD",
    'require("node:child_process").execFileSync("git", ["commit", "--allow-empty", "-m", "new HEAD"])',
    false,
  ],
])(
  "rejects a %s during verification",
  async ([, mutation, dirty], { onTestFinished }) => {
    const { cwd, commit, write, run, report } = await fixture(onTestFinished);
    mkdirSync(path.join(cwd, ".yarn/releases"), { recursive: true });
    mkdirSync(path.join(cwd, ".changeset"));
    write(".gitignore", ".verification/\n");
    // Stand in for Yarn so the icon command changes the candidate mid-run.
    write(
      ".yarn/releases/yarn-4.19.0.cjs",
      `if (process.argv[2] === "node") ${mutation}`,
    );
    const head = await commit();
    await expect(run("--unit", "--base", "HEAD")).rejects.toMatchObject({
      exitCode: 1,
    });
    expect(report()).toMatchObject({ status: "fail", head, dirty });
    expect(
      report().checks.filter((check) => check.status === "fail"),
    ).toMatchObject([{ id: "candidate" }]);
  },
  20000,
);
