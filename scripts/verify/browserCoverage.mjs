import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { browserTestFiles } from "../../test/browser/componentTests.mjs";
import { verifyBrowserResults } from "./plan.mjs";

const name = /^react-(\d+)-shard-(\d+)\.json$/;

// Check that the shards for each React version together ran every browser
// file, so a suite that silently skips itself cannot pass the matrix.
export function checkBrowserCoverage(dir, { react, shards, files }) {
  const groups = new Map(react.map((version) => [version, new Map()]));
  for (const file of readdirSync(dir)) {
    const match = name.exec(file);
    if (!match) continue;
    const [version, shard] = match.slice(1).map(Number);
    if (!groups.has(version))
      throw new Error(`Unexpected React ${version} result ${file}`);
    groups
      .get(version)
      .set(shard, JSON.parse(readFileSync(path.join(dir, file), "utf8")));
  }
  for (const [version, results] of groups) {
    for (let shard = 1; shard <= shards; shard++) {
      if (!results.has(shard))
        throw new Error(`Missing React ${version} shard ${shard}/${shards}`);
    }
    try {
      verifyBrowserResults([...results.values()], files, { react: version });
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
  const react = values.react?.split(",").map(Number) ?? [];
  const shards = Number(values.shards);
  if (
    positionals.length !== 1 ||
    !react.length ||
    !react.every(Number.isInteger) ||
    !Number.isInteger(shards) ||
    shards < 1
  ) {
    throw new Error(
      "Usage: node scripts/verify/browserCoverage.mjs <results dir> --react 16,17,18,19 --shards 3",
    );
  }
  checkBrowserCoverage(positionals[0], {
    react,
    shards,
    files: browserTestFiles(),
  });
  console.log(`Every browser file passed a test on React ${react.join(", ")}.`);
}
