import { existsSync, readFileSync } from "node:fs";
import { parseChangesetFile } from "@changesets/parse";

// Each changed package needs a release decision. Changesets supports "none"
// for internal changes that don't need a version bump.
export function checkChangesets(
  packages,
  files,
  read = (file) => readFileSync(file, "utf8"),
) {
  const missing = new Set(packages);
  const releases = [];
  for (const file of files) {
    const { releases: entries, summary } = parseChangesetFile(read(file));
    if (entries.length && !summary)
      throw new Error(`Missing summary in ${file}`);
    for (const { name, type } of entries) {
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

export function changedNotes(changedFiles) {
  return changedFiles.filter(
    (file) =>
      /^\.changeset\/(?!README\.md$)[^/]+\.md$/.test(file) && existsSync(file),
  );
}
