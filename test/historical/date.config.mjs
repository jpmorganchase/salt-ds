import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: [
      "packages/date-adapters/src/__tests__/calendar.properties.spec.ts",
      "packages/date-adapters/src/__tests__/dayjs.spec.ts",
    ],
    setupFiles: ["test/historical/fixtures/clock.mjs"],
  },
});
