import { beforeEach, vi } from "vitest";

// Day.js uses today's offset to resolve an ambiguous wall time. Preserve the
// original winter offset after the date adapters have extended the native Date.
beforeEach(() => {
  vi.setSystemTime(new Date("2025-01-15T12:00:00Z"));
});
