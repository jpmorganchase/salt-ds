import { afterEach, expect, it, vi } from "vitest";
import { AdapterDayjs } from "../dayjs-adapter";

function useHostZone(timeZone: string) {
  vi.stubEnv("TZ", timeZone);
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(timeZone);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  ["subtract", "2024-11-04 01:30", "2024-11-03T06:30:00.000Z"],
  ["add", "2024-11-02 01:30", "2024-11-03T05:30:00.000Z"],
] as const)(
  "keeps the valid system offset when using %s in a repeated hour",
  (operation, input, expected) => {
    useHostZone("America/New_York");
    const adapter = new AdapterDayjs();
    const value = adapter.parse(input, "YYYY-MM-DD HH:mm").date;
    const result = adapter[operation](value, { days: 1 });
    expect(adapter.getTimezone(result)).toBe("system");
    expect(result.toISOString()).toBe(expected);
    expect(result.utcOffset()).toBe(value.utcOffset());
  },
);

it("accepts the new system offset when the hour occurs only once", () => {
  useHostZone("America/New_York");
  const adapter = new AdapterDayjs();
  const start = adapter.parse("2024-11-04 00:30", "YYYY-MM-DD HH:mm").date;
  const previous = adapter.subtract(start, { days: 1 });
  expect(previous.toISOString()).toBe("2024-11-03T04:30:00.000Z");
  expect(previous.format("HH:mm Z")).toBe("00:30 -04:00");
});
