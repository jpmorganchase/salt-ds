import assert from "node:assert/strict";
import path from "node:path";
import { cssInline } from "css-inline-plugin";
import { build } from "vite";

// Resolve Salt imports to a single source tree, even in CI or with stale dist
// files present. Keep the fixture, fonts and dependencies identical.
export async function capture(browser, source, dir) {
  const { output } = await build({
    configFile: false,
    envDir: false,
    publicDir: false,
    logLevel: "warn",
    plugins: [cssInline()],
    resolve: {
      alias: Object.fromEntries(
        ["core", "icons", "styles", "theme", "window"].map((name) => [
          `@salt-ds/${name}`,
          path.resolve(source, "packages", name, "src"),
        ]),
      ),
    },
    build: {
      write: false,
      assetsInlineLimit: Number.POSITIVE_INFINITY,
      rolldownOptions: { input: "test/visual/controls.tsx" },
    },
  });

  const page = await browser.newPage({
    viewport: { width: 820, height: 2048 },
    reducedMotion: "reduce",
    offline: true,
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    // Run the in-memory bundle without a server or external requests.
    await page.addStyleTag({
      content: output.find((item) => item.fileName.endsWith(".css")).source,
    });
    await page.addScriptTag({
      type: "module",
      content: output.find((item) => item.isEntry).code,
    });
    await page
      .getByRole("button", { name: "Save" })
      .first()
      .waitFor({ timeout: 5000 });
    await page.evaluate(async () => {
      await document.fonts.ready;
      if (
        ![...document.fonts].some(
          (font) => font.family === "Open Sans" && font.status === "loaded",
        )
      ) {
        throw new Error("Open Sans failed to load");
      }
    });
    const images = {};
    for (const name of [
      "salt-light",
      "salt-dark",
      "salt-next-light",
      "salt-next-dark",
    ]) {
      const panel = page.locator(`[data-example="${name}"]`);
      assert.equal(
        await panel.getByRole("button", { name: "Save" }).count(),
        5,
        `Expected a Save button for each density in ${name}`,
      );
      images[name] = await panel.screenshot({
        path: path.join(dir, `${name}.png`),
        animations: "disabled",
      });
    }
    assert.deepEqual(errors, []);
    return images;
  } finally {
    await page.close();
  }
}
