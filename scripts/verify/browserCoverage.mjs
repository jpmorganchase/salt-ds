import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { browserTestFiles } from "../../test/browser/componentTests.mjs";
import { verifyBrowserResults } from "./plan.mjs";

const resultName = /^react-(.*)-shard-(.*)\.json$/;

// Require one spelling per ID so an alias cannot overwrite a valid result.
function matrixId(value, source) {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1 || String(id) !== String(value))
    throw new Error(`Invalid browser matrix ID in ${source}`);
  return id;
}

// Check that the shards for each React version together ran every browser
// file, so a suite that silently skips itself cannot pass the matrix.
export function checkBrowserCoverage(dir, { react, shards, files }) {
  const shardCount = matrixId(shards, "--shards");
  const groups = new Map(
    react.map((version) => [matrixId(version, "--react"), new Map()]),
  );
  if (!groups.size || groups.size !== react.length)
    throw new Error("React matrix must contain distinct versions");
  for (const file of readdirSync(dir)) {
    const match = resultName.exec(file);
    if (!match) continue;
    const version = matrixId(match[1], file);
    const shard = matrixId(match[2], file);
    if (!groups.has(version) || shard > shardCount)
      throw new Error(`Unexpected React ${version} result ${file}`);
    const result = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    if (result.success !== true || result.numFailedTests !== 0)
      throw new Error(`Failed browser matrix result ${file}`);
    groups.get(version).set(shard, result);
  }
  for (const [version, results] of groups) {
    for (let shard = 1; shard <= shardCount; shard++) {
      if (!results.has(shard))
        throw new Error(
          `Missing React ${version} shard ${shard}/${shardCount}`,
        );
    }
    try {
      verifyBrowserResults([...results.values()], files, {
        react: version,
        runtime: { browser: "chromium", react: version },
      });
    } catch (error) {
      throw new Error(`React ${version}: ${error.message}`);
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      react: { type: "string" },
      shards: { type: "string" },
    },
  });
  if (positionals.length !== 1 || !values.react || !values.shards) {
    throw new Error(
      "Usage: node scripts/verify/browserCoverage.mjs <results dir> --react 16,17,18,19 --shards 3",
    );
  }
  const react = values.react.split(",");
  checkBrowserCoverage(positionals[0], {
    react,
    shards: values.shards,
    files: browserTestFiles(),
  });
  console.log(
    `Every applicable browser file passed a test on React ${react.join(", ")}.`,
  );
}
