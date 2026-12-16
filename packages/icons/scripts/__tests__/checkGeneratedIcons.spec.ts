import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, it } from "vitest";
import { checkGeneratedIcons } from "../checkGeneratedIcons.mjs";

it("reports stale, missing and obsolete icons without changing the workspace", async ({
  onTestFinished,
}) => {
  const root = mkdtempSync(path.join(tmpdir(), "salt-icons-test-"));
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const component = "packages/icons/src/components/Help.tsx";
  const obsolete = "packages/icons/src/components/Removed.tsx";
  const css = "packages/icons/saltIcons.css";
  const generate = (dir: string) => {
    mkdirSync(path.dirname(path.join(dir, component)), { recursive: true });
    writeFileSync(path.join(dir, component), "help");
    writeFileSync(path.join(dir, css), "style");
  };
  generate(root);
  await checkGeneratedIcons(root, generate);

  unlinkSync(path.join(root, component));
  writeFileSync(path.join(root, obsolete), "old");
  writeFileSync(path.join(root, css), "draft");
  await expect(checkGeneratedIcons(root, generate)).rejects.toThrow(
    /saltIcons\.css.*Help\.tsx.*Removed\.tsx/s,
  );
  expect(existsSync(path.join(root, component))).toBe(false);
  expect(readFileSync(path.join(root, obsolete), "utf8")).toBe("old");
  expect(readFileSync(path.join(root, css), "utf8")).toBe("draft");
});
