import "dayjs/locale/fr";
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

it("preserves New York midnight when the host skips it", () => {
  useHostZone("America/Havana");
  const adapter = new AdapterDayjs({ locale: "fr" });
  const iso = "2025-03-09T05:30:00.000Z";
  const value = adapter.date(iso, "America/New_York");
  expect(adapter.toJSDate(value).toISOString()).toBe(iso);
  expect(value.format("HH:mm Z")).toBe("00:30 -05:00");
  expect(adapter.getTimezone(value)).toBe("America/New_York");
  expect(adapter.format(value, "HH:mm")).toBe("00:30");
  expect(adapter.clone(value).format("HH:mm Z")).toBe("00:30 -05:00");
  expect(adapter.setTimezone(value, "UTC").format("HH:mm")).toBe("00:30");
  expect(adapter.startOf(value, "day").toISOString()).toBe(
    "2025-03-09T05:00:00.000Z",
  );
  const later = adapter.set(value, { minute: 45 });
  expect(later.format("HH:mm Z")).toBe("00:45 -05:00");
  expect(later.toISOString()).toBe("2025-03-09T05:45:00.000Z");
  expect(adapter.set(later, { minute: 0 }).toISOString()).toBe(
    "2025-03-09T05:00:00.000Z",
  );
});

it("applies a millisecond across Lord Howe's half-hour gap when the host skips a full hour", () => {
  useHostZone("Australia/Sydney");
  const adapter = new AdapterDayjs({ locale: "fr" });
  const iso = "2025-10-04T15:29:59.999Z";
  const value = adapter.date(iso, "Australia/Lord_Howe");
  const next = adapter.add(value, { milliseconds: 1 });
  expect(next.toISOString()).toBe("2025-10-04T15:30:00.000Z");
  expect(next.format("HH:mm Z")).toBe("02:30 +11:00");
  expect(next.locale()).toBe("fr");
  expect(adapter.getTime(next).hour).toBe(2);
  expect(next.locale("en").format("HH:mm Z")).toBe("02:30 +11:00");
  expect(adapter.getTimezone(next)).toBe("Australia/Lord_Howe");
  expect(adapter.subtract(next, { milliseconds: 1 }).toISOString()).toBe(iso);
  expect(value.toISOString()).toBe(iso);
});

it("applies an elapsed hour after a calendar day crossing spring DST", () => {
  useHostZone("America/New_York");
  const adapter = new AdapterDayjs();
  const input = adapter.date("2025-03-08T12:00:00", "America/New_York");
  const result = adapter.add(input, { days: 1, hours: 1 });
  expect(result.toISOString()).toBe("2025-03-09T17:00:00.000Z");
  expect(result.format("HH:mm Z")).toBe("13:00 -04:00");
});

it.each([
  ["Europe/Berlin", "2025-03-09T02:30:00.000Z", "03:30 +01:00"],
  ["Atlantic/Cape_Verde", "2025-11-02T03:30:00.000Z", "02:30 -01:00"],
  ["Etc/UTC", "2025-03-09T02:30:00.000Z", "02:30 +00:00"],
])(
  "distinguishes %s from an accidental zero offset during a host transition",
  (zone, iso, expected) => {
    useHostZone("America/New_York");
    const adapter = new AdapterDayjs();
    const value = adapter.date(iso, zone);
    expect(value.toISOString()).toBe(iso);
    expect(value.format("HH:mm Z")).toBe(expected);
  },
);

it.each([
  ["Europe/Berlin", "2025-03-09 00:30 +01:00", "2025-03-08T23:30:00.000Z"],
  ["America/Toronto", "2025-03-09 00:30 -05:00", "2025-03-09T05:30:00.000Z"],
])("reassigns a clock skipped by the host to %s", (target, clock, instant) => {
  useHostZone("America/Havana");
  const adapter = new AdapterDayjs({ locale: "fr" });
  const value = adapter.date("2025-03-09T05:30:00Z", "America/New_York");
  const changed = adapter.setTimezone(value, target);
  expect(changed.format("YYYY-MM-DD HH:mm Z")).toBe(clock);
  expect(changed.toISOString()).toBe(instant);
  expect(adapter.getTimezone(changed)).toBe(target);
  expect(changed.locale()).toBe("fr");
  expect(value.format("HH:mm Z")).toBe("00:30 -05:00");
});

it.each([
  ["2025-11-02T05:30:00.000Z", "01:30 -04:00"],
  ["2025-11-02T06:30:00.000Z", "01:30 -05:00"],
])(
  "keeps the matching offset when reassigning %s in a repeated hour",
  (iso, clock) => {
    useHostZone("UTC");
    const adapter = new AdapterDayjs();
    const value = adapter.date(iso, "America/New_York");
    const changed = adapter.setTimezone(value, "America/Toronto");
    expect(changed.format("HH:mm Z")).toBe(clock);
    expect(changed.toISOString()).toBe(iso);
  },
);

it("moves a nonexistent target time forward through the target gap", () => {
  useHostZone("UTC");
  const adapter = new AdapterDayjs();
  const value = adapter.date("2025-03-09T02:30:00", "UTC");
  const changed = adapter.setTimezone(value, "America/Toronto");
  expect(changed.toISOString()).toBe("2025-03-09T07:30:00.000Z");
  expect(changed.format("HH:mm Z")).toBe("03:30 -04:00");
});
