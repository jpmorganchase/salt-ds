import { existsSync } from "node:fs";

/** @returns {import("playwright").LaunchOptions | undefined} */
export function browserLaunchOptions(browser, isCI) {
  if (browser !== "chromium") return undefined;

  const executablePath = process.env.SALT_CHROMIUM_EXECUTABLE;
  if (executablePath) return { executablePath };

  // Keep Playwright's Chrome channel wherever available, including CI.
  if (
    !isCI &&
    process.platform === "linux" &&
    !existsSync("/opt/google/chrome/chrome") &&
    existsSync("/usr/bin/chromium")
  ) {
    return { executablePath: "/usr/bin/chromium" };
  }
  return { channel: "chrome" };
}
