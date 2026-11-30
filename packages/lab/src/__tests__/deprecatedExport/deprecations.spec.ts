import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { describe, expect, it } from "vitest";

const labSrc = fileURLToPath(new URL("../../", import.meta.url));

// Bundles a single export from lab's root index, as a consumer's bundler
// would, and returns the lab modules that end up in the bundle.
async function bundledLabModules(exportName: string) {
  const { metafile } = await build({
    stdin: {
      contents: `export { ${exportName} } from "./index";`,
      resolveDir: labSrc,
      loader: "ts",
    },
    absWorkingDir: labSrc,
    bundle: true,
    write: false,
    metafile: true,
    format: "esm",
    packages: "external",
    jsx: "automatic",
    loader: { ".css": "text", ".js": "jsx" },
    logLevel: "silent",
  });
  const [output] = Object.values(metafile.outputs);
  return Object.entries(output.inputs)
    .filter(([, { bytesInOutput }]) => bytesInOutput > 0)
    .map(([input]) => input);
}

describe("deprecations", () => {
  it.each([
    ["useEventCallback", ["utils/"]],
    ["ContentStatus", ["content-status/", "utils/"]],
  ])(
    "lets bundlers drop the deprecated exports a consumer doesn't import, when importing %s",
    async (exportName, expectedDirectories) => {
      const unexpectedModules = (await bundledLabModules(exportName)).filter(
        (module) =>
          module !== "deprecations.ts" &&
          !expectedDirectories.some((directory) =>
            module.startsWith(directory),
          ),
      );

      expect(unexpectedModules).toEqual([]);
    },
  );
});
