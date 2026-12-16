import dayjs from "dayjs";
import "dayjs/locale/fr";
import { expect, it, vi } from "vitest";
import { AdapterDateFns } from "../date-fns-adapter";
import { AdapterDateFnsTZ } from "../date-fns-tz-adapter";
import { AdapterDayjs } from "../dayjs-adapter";
import type { DateFrameworkType, SaltDateAdapter } from "../index";
import { AdapterLuxon } from "../luxon-adapter";
import { AdapterMoment } from "../moment-adapter";

function isoDay(year: number, monthIndex: number, day: number) {
  return new Date(Date.UTC(year, monthIndex, day)).toISOString().slice(0, 10);
}

function daysInMonth(year: number, monthIndex: number) {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function checkCalendar<T extends DateFrameworkType>(
  adapter: SaltDateAdapter<T>,
) {
  it(`${adapter.constructor.name} rolls days over and clamps months at calendar boundaries`, () => {
    const format = (value: T) => adapter.format(value, "YYYY-MM-DD");
    // Include century years on both sides of the Gregorian leap-year exception.
    for (const year of [1900, 2000, 2023, 2024, 2100]) {
      for (let month = 0; month < 12; month++) {
        const lastDay = daysInMonth(year, month);
        const end = isoDay(year, month, lastDay);
        const date = adapter.date(end, "UTC");
        const tomorrow = adapter.add(date, { days: 1 });
        expect(format(tomorrow), end).toBe(isoDay(year, month + 1, 1));
        expect(format(adapter.subtract(tomorrow, { days: 1 })), end).toBe(end);

        const day = Math.min(lastDay, daysInMonth(year, month + 1));
        const nextMonth = adapter.add(date, { months: 1 });
        expect(format(nextMonth), end).toBe(isoDay(year, month + 1, day));
        expect(format(date), `input mutated for ${end}`).toBe(end);
      }
    }
  });
}

const zone = "America/New_York";
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: zone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function* transitions() {
  const spring = Date.UTC(2024, 2, 10, 7);
  const autumn = Date.UTC(2024, 10, 3, 6);
  for (const transition of [spring, autumn]) {
    for (let minute = -90; minute <= 90; minute += 15) {
      const instant = new Date(transition + minute * 60_000);
      yield { iso: instant.toISOString(), time: clock.format(instant) };
    }
  }
}

function checkTimezone<T extends DateFrameworkType>(
  adapter: SaltDateAdapter<T>,
) {
  it(`${adapter.constructor.name} preserves explicit instants on both sides of DST transitions`, () => {
    for (const { iso, time } of transitions()) {
      const local = adapter.date(iso, zone);
      expect(adapter.getTimezone(local), iso).toBe(zone);
      expect(adapter.toJSDate(local).toISOString(), iso).toBe(iso);
      expect(adapter.format(local, "HH:mm"), iso).toBe(time);
    }
  });

  it(`${adapter.constructor.name} preserves wall time when reassigning UTC around DST`, () => {
    for (const { iso, time } of transitions()) {
      const local = adapter.date(iso, zone);
      const converted = adapter.setTimezone(local, "UTC");
      expect(adapter.toJSDate(converted).toISOString().slice(11, 16), iso).toBe(
        time,
      );
    }
  });
}

// Both instants display as 01:30 in New York on 2024-11-03, one hour apart.
// Calendar arithmetic that lands there keeps the input's offset. AdapterDateFnsTZ
// always picks the earlier instant, so it is not part of this check.
function checkRepeatedHour<T extends DateFrameworkType>(
  adapter: SaltDateAdapter<T>,
) {
  it.each([
    ["add", "2024-11-02T05:30:00.000Z", "2024-11-03T05:30:00.000Z"],
    ["subtract", "2024-11-04T06:30:00.000Z", "2024-11-03T06:30:00.000Z"],
  ] as const)(
    `${adapter.constructor.name}.%s keeps the input's offset in the repeated hour`,
    (operation, iso, expected) => {
      const start = adapter.date(iso, zone);
      const result = adapter[operation](start, { days: 1 });
      expect(adapter.toJSDate(result).toISOString()).toBe(expected);
      expect(adapter.format(result, "YYYY-MM-DD HH:mm")).toBe(
        "2024-11-03 01:30",
      );
      expect(adapter.getTimezone(result)).toBe(zone);
    },
  );
}

checkCalendar(new AdapterDateFns());
checkCalendar(new AdapterDateFnsTZ());
checkCalendar(new AdapterDayjs());
checkCalendar(new AdapterLuxon());
checkCalendar(new AdapterMoment());

checkTimezone(new AdapterDateFnsTZ());
checkTimezone(new AdapterDayjs());
checkTimezone(new AdapterLuxon());
checkTimezone(new AdapterMoment());

checkRepeatedHour(new AdapterDayjs());
checkRepeatedHour(new AdapterLuxon());
checkRepeatedHour(new AdapterMoment());

it.each(["add", "subtract"] as const)(
  "AdapterDayjs.%s keeps both occurrences of the repeated hour distinct",
  (operation) => {
    const adapter = new AdapterDayjs();
    const delta = operation === "add" ? 60_000 : -60_000;
    for (const hour of [5, 6]) {
      // Both instants display as 01:30 in New York, one hour apart.
      const instant = Date.UTC(2024, 10, 3, hour, 30);
      const iso = new Date(instant).toISOString();
      const local = adapter.date(iso, zone);
      const next = adapter[operation](local, { minutes: 1 });
      expect(next.valueOf(), iso).toBe(instant + delta);
      expect(local.valueOf(), iso).toBe(instant);
    }
  },
);

it("leaves Day.js inputs untouched for zero-length operations", () => {
  const adapter = new AdapterDayjs();
  const iso = "2024-11-03T06:30:00.000Z";
  const local = Object.freeze(adapter.date(iso, zone));
  for (const operation of ["add", "subtract"] as const) {
    const same = adapter[operation](local, { minutes: 0 });
    expect(same.toISOString()).toBe(iso);
    expect(local.toISOString()).toBe(iso);
  }
});

it.each([
  ["America/New_York", "2024-03-10T07:00:00.000Z"],
  ["America/New_York", "2024-11-03T06:00:00.000Z"],
  ["Australia/Lord_Howe", "2024-04-06T15:00:00.000Z"],
  ["Australia/Lord_Howe", "2024-10-05T15:30:00.000Z"],
])("preserves elapsed time across %s at %s", (timezone, iso) => {
  const adapter = new AdapterDayjs({ locale: "fr" }, dayjs);
  const boundary = Date.parse(iso);
  const previous = new Date(boundary - 60_000).toISOString();
  const start = adapter.date(previous, timezone);
  const end = adapter.date(iso, timezone);
  const next = adapter.add(start, { minutes: 1 });
  const prior = adapter.subtract(end, { minutes: 1 });
  expect(next.toISOString()).toBe(iso);
  expect(prior.toISOString()).toBe(previous);
  expect(next.format()).toBe(end.format());
  expect(prior.format()).toBe(start.format());
  for (const value of [next, prior]) {
    expect(adapter.getTimezone(value)).toBe(timezone);
    expect(value.locale()).toBe("fr");
  }
  expect(start.toISOString()).toBe(previous);
  expect(end.toISOString()).toBe(iso);
});

it("keeps UTC and system dates in their original mode for elapsed durations", () => {
  const adapter = new AdapterDayjs();
  const instant = Date.UTC(2024, 10, 3, 5, 59);
  const delta = { hours: 1, seconds: 2, milliseconds: 3 };
  for (const start of [dayjs.utc(instant), dayjs(instant)]) {
    const end = adapter.add(start, delta);
    expect(end.valueOf()).toBe(instant + 3_602_003);
    expect(adapter.getTimezone(end)).toBe(adapter.getTimezone(start));
    expect(adapter.subtract(end, delta).valueOf()).toBe(instant);
  }
});

it("keeps a calendar day distinct from 24 elapsed hours", () => {
  const adapter = new AdapterDayjs();
  const noon = adapter.date("2024-03-09T17:00:00.000Z", zone);
  const tomorrow = adapter.add(noon, { days: 1 });
  const elapsed = adapter.add(noon, { hours: 24 });
  expect(tomorrow.format("YYYY-MM-DD HH:mm")).toBe("2024-03-10 12:00");
  expect(elapsed.format("YYYY-MM-DD HH:mm")).toBe("2024-03-10 13:00");
});

it.each([
  ["Asia/Kolkata", "2024-03-31", "2024-03-30T18:30:00.000Z", 24],
  ["Asia/Kolkata", "2024-10-27", "2024-10-26T18:30:00.000Z", 24],
  ["America/New_York", "2024-03-10", "2024-03-10T05:00:00.000Z", 23],
  ["America/New_York", "2024-11-03", "2024-11-03T04:00:00.000Z", 25],
] as const)(
  "resolves Day.js boundaries in %s on %s independently of the host clock",
  (timezone, day, iso, hours) => {
    const adapter = new AdapterDayjs({ locale: "fr" });
    const midnight = adapter.date(day, timezone);
    const start = adapter.startOf(midnight, "day");
    const end = adapter.endOf(midnight, "day");
    expect(start.toISOString()).toBe(iso);
    expect(end.valueOf() + 1).toBe(Date.parse(iso) + hours * 3_600_000);
    expect(start.format("HH:mm:ss.SSS")).toBe("00:00:00.000");
    expect(end.format("HH:mm:ss.SSS")).toBe("23:59:59.999");
    for (const boundary of [start, end]) {
      expect(adapter.getTimezone(boundary)).toBe(timezone);
      expect(boundary.locale()).toBe("fr");
    }
  },
);

it.each([
  [
    "America/Havana",
    "startOf",
    ["2024-11-03T04:30:00Z", "2024-11-03T17:00:00Z"],
    "2024-11-03T04:00:00.000Z",
  ],
  [
    "America/Santiago",
    "endOf",
    ["2024-04-06T15:00:00Z", "2024-04-07T03:30:00Z"],
    "2024-04-07T03:59:59.999Z",
  ],
] as const)(
  "in %s Day.js %s includes both occurrences of the repeated hour",
  (timezone, operation, inputs, expected) => {
    const adapter = new AdapterDayjs();
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      for (const today of ["2025-01-01", "2025-07-01"]) {
        vi.setSystemTime(new Date(today));
        for (const iso of inputs) {
          const input = adapter.date(iso, timezone);
          const boundary = adapter[operation](input, "day");
          expect(boundary.toISOString(), `${iso} when today is ${today}`).toBe(
            expected,
          );
        }
      }
    } finally {
      vi.useRealTimers();
    }
  },
);

it.each([
  ["add", "2024-03-09T06:30:00.000Z", 1, "2024-03-10T07:30:00.000Z"],
  ["subtract", "2024-03-11T07:30:00.000Z", 1, "2024-03-10T06:30:00.000Z"],
  ["add", "2024-11-02T04:30:00.000Z", 2, "2024-11-03T06:30:00.000Z"],
  ["subtract", "2024-11-04T07:30:00.000Z", 2, "2024-11-03T05:30:00.000Z"],
] as const)(
  "AdapterDayjs.%s applies calendar units before elapsed time from %s",
  (operation, iso, hours, expected) => {
    const adapter = new AdapterDayjs({ locale: "fr" });
    const start = adapter.date(iso, zone);
    const combined = adapter[operation](start, { days: 1, hours });
    const calendar = adapter[operation](start, { days: 1 });
    const sequential = adapter[operation](calendar, { hours });
    expect(combined.toISOString()).toBe(expected);
    expect(combined.valueOf()).toBe(sequential.valueOf());
    expect(combined.format()).toBe(adapter.date(expected, zone).format());
    expect(adapter.getTimezone(combined)).toBe(zone);
    expect(combined.locale()).toBe("fr");
    expect(start.toISOString()).toBe(iso);
  },
);
