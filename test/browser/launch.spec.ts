import { existsSync } from "node:fs";
import { afterEach, expect, it, vi } from "vitest";
import { browserLaunchOptions } from "./launch.mjs";

vi.mock("node:fs", () => ({ existsSync: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

it("keeps Chrome in CI and when installed locally", () => {
  vi.stubEnv("SALT_CHROMIUM_EXECUTABLE", undefined);
  vi.mocked(existsSync).mockReturnValue(true);
  expect(browserLaunchOptions("chromium", false)).toEqual({
    channel: "chrome",
  });
  vi.mocked(existsSync).mockImplementation(
    (file) => file === "/usr/bin/chromium",
  );
  expect(browserLaunchOptions("chromium", true)).toEqual({ channel: "chrome" });
});

it.runIf(process.platform === "linux")(
  "uses installed Chromium when local Chrome is missing",
  () => {
    vi.stubEnv("SALT_CHROMIUM_EXECUTABLE", undefined);
    vi.mocked(existsSync).mockImplementation(
      (file) => file === "/usr/bin/chromium",
    );
    expect(browserLaunchOptions("chromium", false)).toEqual({
      executablePath: "/usr/bin/chromium",
    });
  },
);

it("only applies an explicit binary to Chromium", () => {
  vi.stubEnv("SALT_CHROMIUM_EXECUTABLE", "/custom/chromium");
  expect(browserLaunchOptions("chromium", true)).toEqual({
    executablePath: "/custom/chromium",
  });
  expect(browserLaunchOptions("webkit", true)).toBeUndefined();
  expect(browserLaunchOptions("firefox", false)).toBeUndefined();
});
