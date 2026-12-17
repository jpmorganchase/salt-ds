import assert from "node:assert/strict";
import path from "node:path";
import { cssInline } from "css-inline-plugin";
import { build, normalizePath } from "vite";
import { sha256 } from "../../scripts/verify/integrity.mjs";

// Keep the site's example and dependencies fixed while changing Salt sources.
export async function buildTableApp(source) {
  const alias = Object.fromEntries(
    ["core", "icons", "styles", "theme", "window"].map((name) => [
      `@salt-ds/${name}`,
      path.resolve(source, "packages", name, "src"),
    ]),
  );
  const group = normalizePath(
    path.join(
      alias["@salt-ds/core"],
      "toggle-button-group/ToggleButtonGroup.tsx",
    ),
  );
  let groupHash;
  const { output } = await build({
    configFile: false,
    envDir: false,
    publicDir: false,
    logLevel: "warn",
    // The site normally leaves JSX transformation to Next.js.
    oxc: { jsx: { runtime: "automatic" } },
    // The site installs its own React. Hooks must share the fixture renderer.
    resolve: { alias, dedupe: ["react", "react-dom"] },
    plugins: [
      {
        name: "identify-toggle-button-group",
        enforce: "pre",
        transform(code, id) {
          if (id === group) groupHash = sha256(code);
        },
      },
      cssInline(),
    ],
    build: {
      write: false,
      assetsInlineLimit: Number.POSITIVE_INFINITY,
      rolldownOptions: { input: "test/journeys/table.jsx" },
    },
  });
  const entry = output.find((item) => item.isEntry);
  const css = output.find((item) => item.fileName.endsWith(".css"));
  assert.ok(
    groupHash && entry.modules[group]?.renderedLength > 0,
    "Missing expected ToggleButtonGroup source in app bundle",
  );
  assert.ok(css && output.length === 2, "Unexpected external app assets");
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Salt table variants</title><link rel="icon" href="data:,">
<style>${css.source}</style></head>
<body><script type="module">${entry.code.replaceAll(/<\/script/gi, "<\\/script")}</script></body></html>`;
  return { html, groupHash };
}
