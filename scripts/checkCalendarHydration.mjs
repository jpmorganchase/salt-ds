import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chromium } from "playwright";

const fixtures = [
  ["boundary", "01", "Tuesday 01 December 2026", "Wednesday 02 December 2026"],
  ["sameMonth", "15", "Tuesday 15 December 2026", "Wednesday 16 December 2026"],
];

export async function checkCalendarHydration(url, launchOptions) {
  const browser = await chromium.launch(launchOptions);
  try {
    const options = { timezoneId: "America/Los_Angeles", locale: "en-US" };
    const readCalendar = async (page, testCase, day, name) => {
      const calendar = page
        .locator(`[data-case="${testCase}"]`)
        .getByRole("application", { name: "December 2026", exact: true });
      await calendar.waitFor({ state: "visible" });
      const today = calendar.locator('[aria-current="date"]');
      assert.equal(await today.count(), 1, `${testCase}: one day is Today`);
      assert.equal((await today.textContent()).trim(), day);
      assert.equal(await today.getAttribute("aria-label"), name);
      return today;
    };

    const serverPage = await browser.newPage({
      ...options,
      javaScriptEnabled: false,
    });
    serverPage.setDefaultTimeout(10_000);
    await serverPage.goto(url);
    for (const [testCase, day, name] of fixtures) {
      await readCalendar(serverPage, testCase, day, name);
    }
    await serverPage.close();

    const page = await browser.newPage(options);
    page.setDefaultTimeout(10_000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (
        message.type() === "error" &&
        /hydrat|React error #(?:418|423|425)/i.test(message.text())
      ) {
        errors.push(message.text());
      }
    });
    await page.goto(url);
    for (const [testCase, day, name, next] of fixtures) {
      const section = page.locator(`[data-case="${testCase}"]`);
      await page
        .locator(`[data-case="${testCase}"][data-hydrated="true"]`)
        .waitFor();
      const today = await readCalendar(page, testCase, day, name);
      await today.press("ArrowRight");
      await page.keyboard.press("Enter");
      await section
        .getByRole("button", { name: `${next}, selected` })
        .waitFor();
    }
    assert.deepEqual(errors, [], "Calendar hydration should not report errors");
  } finally {
    await browser.close();
  }
}

export async function checkPackedCalendarHydration(nextBin, appDir, env) {
  const server = spawn(
    process.execPath,
    [nextBin, "start", appDir, "--hostname", "127.0.0.1", "--port", "0"],
    { env, stdio: ["ignore", "pipe", "pipe"] },
  );
  const closed = once(server, "close").catch(() => {});
  let output = "";
  for (const stream of [server.stdout, server.stderr]) {
    stream.setEncoding("utf8");
    stream.on("data", (chunk) => {
      output += chunk;
    });
  }
  try {
    let port;
    for (let i = 0; i < 200 && server.exitCode === null; i++) {
      port = output.match(/http:\/\/(?:127\.0\.0\.1|localhost):(\d+)/)?.[1];
      if (port && /Ready in/.test(output)) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.ok(
      port && /Ready in/.test(output),
      `Next.js did not start:\n${output}`,
    );
    const executablePath = process.env.SALT_CHROMIUM_EXECUTABLE;
    await checkCalendarHydration(
      `http://127.0.0.1:${port}/dates`,
      executablePath ? { executablePath } : { channel: "chrome" },
    );
    console.log(
      "Calendar hydration passed with UTC SSR and Los Angeles Chromium",
    );
  } finally {
    server.kill();
    await closed;
  }
}
