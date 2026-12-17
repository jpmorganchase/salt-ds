import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";
import { verificationReview } from "../verify/review.mjs";
import { gitFixture } from "./gitFixture.mjs";

it("distinguishes ordinary edits from missing history", () => {
  const changedFiles = [
    "packages/core/src/button/Button.tsx",
    "site/docs/example.mdx",
  ];
  expect(verificationReview({ base: "main", changedFiles })).toEqual({
    status: "unchanged",
    files: [],
  });
  expect(verificationReview({ changedFiles })).toEqual({
    status: "unknown",
    files: [],
  });
});

it("identifies check definitions and their inputs", () => {
  const files = [
    ".github/workflows/test.yml",
    ".github/CODEOWNERS",
    ".gitignore",
    ".storybook/main.ts",
    "scripts/verify.mjs",
    "test/setup.ts",
    "packages/core/src/button/__tests__/helper.ts",
    "site/tests/helper.mjs",
    "site/src/examples/table/Variants.tsx",
    "button.spec.tsx",
    "button.stories.tsx",
    "packages/core/stories/fixtures/rows.ts",
    "tooling/rules/index.ts",
    "vitest.browser.config.mts",
    "tsconfig.base.json",
    ".stylelintrc.json",
    "biome.jsonc",
    "packages/core/package.json",
    "yarn.lock",
    "salt-workflow-plan.md",
    "AGENTS.md",
    "CLAUDE.md",
  ];
  expect(
    verificationReview({ base: "main", changedFiles: [...files, "README.md"] }),
  ).toEqual({ status: "required", files });
});

it("examines only the branch diff, including removed and renamed checks, without loading the candidate", async ({
  onTestFinished,
}) => {
  const { cwd, git, write, commit, opts } = await gitFixture(onTestFinished);
  write("old check.spec.ts", "original");
  write("yarn.lock", "old lock");
  const base = await commit();
  await git("switch", "-c", "topic");
  await git("mv", "old check.spec.ts", "helper.ts");
  await git("rm", "yarn.lock");
  mkdirSync(path.join(cwd, "scripts/verify"), { recursive: true });
  write("scripts/verify/review.mjs", 'throw new Error("candidate ran");');
  const head = await commit();
  await git("switch", "main");
  write("tsconfig.json", "{}");
  await commit();

  const cli = fileURLToPath(new URL("../verify/review.mjs", import.meta.url));
  const { stdout } = await execa(
    process.execPath,
    [cli, "main", "topic"],
    opts,
  );
  expect(JSON.parse(stdout)).toEqual({
    base,
    head,
    verificationReview: {
      status: "required",
      files: ["old check.spec.ts", "scripts/verify/review.mjs", "yarn.lock"],
    },
  });
  expect((await git("branch", "--show-current")).stdout).toBe("main");
  await expect(
    execa(process.execPath, [cli, "missing", "topic"], opts),
  ).rejects.toThrow(/unavailable/);
}, 20000);
