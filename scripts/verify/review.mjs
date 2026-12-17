import { fileURLToPath } from "node:url";
import { baselineSha, git } from "../sourceBaseline.mjs";

const verificationInputs = [
  /^site\/src\/examples\/table\/Variants\.tsx$/,
  /^(?:\.github\/(?:workflows|actions)|\.yarn|tooling|types)\//,
  /^(?:\.changeset\/config\.json|declarations\.d\.ts|(?:AGENTS|CLAUDE|salt-workflow-plan|TESTING)\.md)$/,
  /(?:^|\/)(?:scripts|test|tests|__tests__|__snapshots__|__mocks__|\.storybook|stories)\//,
  /\.(?:test|spec|stories|config)\.[cm]?[jt]sx?$/,
  /(?:^|\/)(?:package\.json|yarn\.lock|package-lock\.json|pnpm-lock\.yaml|\.yarnrc\.yml|\.npmrc)$/,
  /(?:^|\/)(?:CODEOWNERS|\.gitignore|\.gitattributes|\.prettierignore|\.editorconfig)$/,
  /(?:^|\/)(?:biome|cspell|[jt]sconfig(?:\.[^/]+)?)\.jsonc?$/,
  /(?:^|\/)\.(?:stylelint|eslint|prettier)rc(?:\.[^/]+)?$/,
];

export function verificationReview({ base, changedFiles }) {
  const files = changedFiles.filter((file) =>
    verificationInputs.some((pattern) => pattern.test(file)),
  );
  return {
    status: !base ? "unknown" : files.length ? "required" : "unchanged",
    files,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [baseRef, headRef, ...extra] = process.argv.slice(2);
  if (!baseRef || !headRef || extra.length) {
    throw new Error("Usage: node scripts/verify/review.mjs <base> <head>");
  }
  const head = baselineSha(headRef);
  const base = git("merge-base", baselineSha(baseRef), head).trim();
  // A rename out of the test tree must still report the removed check.
  const changedFiles = git(
    "diff",
    "--no-ext-diff",
    "--no-textconv",
    "--no-renames",
    "--name-only",
    "-z",
    base,
    head,
    "--",
  )
    .split("\0")
    .filter(Boolean);
  console.log(
    JSON.stringify(
      {
        base,
        head,
        verificationReview: verificationReview({ base, changedFiles }),
      },
      null,
      2,
    ),
  );
}
