import {
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";

const cli = fileURLToPath(new URL("../verify.mjs", import.meta.url));
it("plans committed, staged, unstaged and untracked changes from a local Git base without fetching", async ({
  onTestFinished,
}) => {
  const cwd = mkdtempSync(path.join(tmpdir(), "salt-verify-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const opts = {
    cwd,
    env: {
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: path.join(cwd, "no-global-config"),
    },
  };
  const git = (...args) => execa("git", args, opts);
  const commit = () =>
    git(
      "-c",
      "user.name=Test",
      "-c",
      "user.email=test@example.com",
      "commit",
      "-m",
      "fixture",
    );
  const write = (name, text) => writeFileSync(path.join(cwd, name), text);
  await git("init", "-b", "main");
  write("package.json", JSON.stringify({ packageManager: "yarn@4.19.0" }));
  write("old.md", "old");
  await git("add", ".");
  await commit();
  await git("switch", "-c", "topic");
  write("committed.md", "committed");
  await git("add", ".");
  await commit();
  renameSync(path.join(cwd, "old.md"), path.join(cwd, "moved.md"));
  await git("add", "-A");
  write(
    "package.json",
    JSON.stringify({ packageManager: "yarn@4.19.0", private: true }),
  );
  write("new issue.md", "untracked");
  const run = (...args) => execa(process.execPath, [cli, ...args], opts);
  const { stdout } = await run("--plan");
  expect(JSON.parse(stdout).changedFiles).toEqual([
    "committed.md",
    "moved.md",
    "new issue.md",
    "old.md",
    "package.json",
  ]);
  await expect(run("--base", "missing")).rejects.toThrow(/unavailable/);
  const report = JSON.parse(
    readFileSync(path.join(cwd, ".verification", "report.json"), "utf8"),
  );
  expect(report).toMatchObject({ status: "fail", checks: [] });
}, 20000);
