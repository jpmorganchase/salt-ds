import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdirSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { extractPackageSources } from "../../scripts/sourceBaseline.mjs";
import { hashFile, sha256 } from "../../scripts/verify/integrity.mjs";
import { groupHash, route } from "./evidence.mjs";
import { buildTableApp } from "./tableApp.mjs";

async function observe(page) {
  return page.evaluate(() => {
    const radios = [...document.querySelectorAll('[role="radio"]')];
    const labels = (filter) =>
      radios.filter(filter).map((el) => el.textContent.trim());
    const table = document.querySelector("table");
    const setting = (prefix) =>
      [...table.classList]
        .find(
          (name) =>
            name.startsWith(prefix) && !name.slice(prefix.length).includes("-"),
        )
        ?.slice(prefix.length);
    return {
      focus: document.activeElement.textContent.trim(),
      checked: labels((el) => el.getAttribute("aria-checked") === "true"),
      stops: labels((el) => el.tabIndex === 0),
      variant: setting("saltTable-"),
      divider: setting("saltTable-divider-"),
    };
  });
}

async function interact(page, { kind, choice, key }) {
  const press = (key) => page.keyboard.press(key);
  const activate = () =>
    page
      .getByRole("radio", { name: choice, exact: true })
      .evaluate((button) => button.click());
  await page.getByRole("button", { name: "Before" }).focus();
  const initial = await observe(page);
  if (kind === "app") {
    // Emulate activation without a preceding focus event.
    await activate();
  } else {
    await press("Tab");
    await press(choice === "Secondary" ? "ArrowRight" : "ArrowLeft");
    await press("Space");
  }
  const activated = await observe(page);
  if (kind === "app") await press("Tab");
  const entered = await observe(page);
  await press(key);
  const explored = await observe(page);
  await press("Tab");
  if (kind === "probe") {
    // The reviewer exercises a second controlled group, then reactivates the
    // unchanged selection without taking focus away from Divider.
    await press("ArrowRight");
    await press("Space");
    await activate();
  }
  const outside = await observe(page);
  await press("Shift+Tab");
  const returned = await observe(page);
  return { initial, activated, entered, explored, outside, returned };
}

export async function playTable(browser, dir, revision, spec) {
  const source = path.resolve(dir, "source");
  mkdirSync(source, { recursive: true });
  let app;
  try {
    extractPackageSources(source, revision);
    app = await buildTableApp(source);
  } finally {
    rmSync(source, { recursive: true, force: true });
  }
  assert.equal(
    app.groupHash,
    groupHash(revision),
    "Wrong ToggleButtonGroup build",
  );
  const bundle = sha256(app.html);
  const server = createServer((request, response) => {
    if (request.url !== route) return response.writeHead(404).end();
    response.writeHead(200, {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    });
    response.end(app.html);
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const url = `http://127.0.0.1:${server.address().port}${route}`;
    const page = await browser.newPage({
      viewport: { width: 840, height: 510 },
      reducedMotion: "reduce",
      serviceWorkers: "block",
    });
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (request) => {
      if (request.request().url() === url) return request.continue();
      errors.push("Unexpected request");
      return request.abort();
    });
    const trace = path.join(dir, "trace.zip");
    const image = path.join(dir, "focus.png");
    const tracing = page.context().tracing;
    await tracing.start({ screenshots: true, snapshots: true });
    let states;
    let loaded;
    try {
      const response = await page.goto(url);
      assert.equal(response.status(), 200);
      assert.equal(response.url(), url);
      loaded = sha256(await response.body());
      assert.equal(loaded, bundle, "Wrong app response");
      await page
        .getByText("Table with variants", { exact: true })
        .waitFor({ state: "attached" });
      await page.evaluate(() => document.fonts.ready);
      states = await interact(page, spec);
      await page.screenshot({
        path: image,
        animations: "disabled",
        fullPage: true,
      });
      assert.deepEqual(errors, []);
    } finally {
      await tracing.stop({ path: trace });
      await page.close();
    }
    return {
      revision,
      groupHash: app.groupHash,
      bundle,
      loaded,
      url,
      states,
      hashes: { "trace.zip": hashFile(trace), "focus.png": hashFile(image) },
    };
  } finally {
    await server[Symbol.asyncDispose]();
  }
}
