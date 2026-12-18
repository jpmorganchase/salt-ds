import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { execa } from "execa";

export async function gitFixture(onTestFinished) {
  const cwd = mkdtempSync(path.join(tmpdir(), "salt-fixture-"));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const opts = {
    cwd,
    env: {
      GIT_CONFIG_NOSYSTEM: "1",
      GIT_CONFIG_GLOBAL: path.join(cwd, "empty"),
    },
  };
  const git = (...args) => execa("git", args, opts);
  const commit = async () => {
    await git("add", "-A");
    await git("commit", "-m", "fixture");
    return (await git("rev-parse", "HEAD")).stdout;
  };
  const write = (name, text) => writeFileSync(path.join(cwd, name), text);
  await git("init", "-b", "main");
  await git("config", "user.name", "Test");
  await git("config", "user.email", "test@example.com");
  return { cwd, git, commit, write, opts };
}
