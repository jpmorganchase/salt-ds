import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["**/*.spec.[jt]s?(x)", "scripts/**/*.spec.mjs"],
    // Regression replays can leave full source snapshots after an interruption.
    exclude: [...configDefaults.exclude, ".vitest/**"],
  },
  resolve: {
    tsconfigPaths: true,
  },
});
