import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { readChangesets } from "@changesets/read";

// Use the release tool's file discovery and parser, including its exclusions.
// "none" records a decision that an internal change needs no version bump.
export async function checkChangesets(packages, files, root = process.cwd()) {
  const published = new Set(
    globSync("packages/*/package.json", { cwd: root }).map(
      (file) => JSON.parse(readFileSync(path.join(root, file), "utf8")).name,
    ),
  );
  const missing = new Set(packages);
  const releases = [];
  for (const { id, releases: entries, summary } of await readChangesets(root)) {
    const file = `.changeset/${id}.md`;
    if (!files.includes(file)) continue;
    if (entries.length && !summary)
      throw new Error(`Missing summary in ${file}`);
    for (const { name, type } of entries) {
      if (!published.has(name))
        throw new Error(`Unknown package ${name} in ${file}`);
      missing.delete(name);
      releases.push({ file, name, type });
    }
  }
  if (missing.size)
    throw new Error(
      `Missing changeset for ${[...missing].join(", ")}. Run yarn changeset.`,
    );
  return releases;
}
