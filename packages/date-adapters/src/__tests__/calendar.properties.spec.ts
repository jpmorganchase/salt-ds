import { expect, it } from "vitest";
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

checkCalendar(new AdapterDateFns());
checkCalendar(new AdapterDateFnsTZ());
checkCalendar(new AdapterDayjs());
checkCalendar(new AdapterLuxon());
checkCalendar(new AdapterMoment());

checkTimezone(new AdapterDateFnsTZ());
checkTimezone(new AdapterDayjs());
checkTimezone(new AdapterLuxon());
checkTimezone(new AdapterMoment());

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
