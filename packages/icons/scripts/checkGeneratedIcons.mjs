import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { glob } from "glob";

function contents(root, file) {
  try {
    return readFileSync(path.join(root, file), "utf8").replaceAll("\r\n", "\n");
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw error;
  }
}

export async function checkGeneratedIcons(root, generate) {
  const temp = mkdtempSync(path.join(tmpdir(), "salt-icons-"));
  try {
    await generate(temp);
    // Include components left behind after deleting or renaming an SVG.
    const files = new Set([
      ...glob.sync("**/*", { cwd: temp, nodir: true }),
      ...glob.sync("packages/icons/src/components/**/*", {
        cwd: root,
        nodir: true,
      }),
    ]);
    const stale = [...files].filter(
      (file) => contents(temp, file) !== contents(root, file),
    );
    if (stale.length) {
      throw new Error(
        [
          "Run yarn workspace @salt-ds/icons build and commit the generated files",
          ...stale.sort(),
        ].join("\n"),
      );
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}
