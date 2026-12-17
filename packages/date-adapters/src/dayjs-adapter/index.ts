import defaultDayjs, { type Dayjs } from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import localeData from "dayjs/plugin/localeData";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";
import weekday from "dayjs/plugin/weekday";
import {
  type AdapterOptions,
  DateDetailError,
  type ParserResult,
  type RecommendedFormats,
  type SaltDateAdapter,
  type TimeFields,
  type Timezone,
} from "../types";

// The timezone plugin stores the IANA zone and the corresponding offset on
// its instances, but Day.js omits both fields from its public declarations.
interface ZonedDayjs extends Dayjs {
  $x?: { $timezone?: string };
  $offset?: number;
}

// A host-local Date cannot hold a clock reading skipped by the host.
// Derive the fields in UTC, including when Day.js clones or changes locale.
// Store the actual instant, so the timezone plugin's two offsets must cancel.
function fromUtcFields(
  instant: Dayjs,
  timezone: string,
  offset: number,
): Dayjs {
  const wall = instant.utc().add(offset, "minute").utcOffset(offset, true);
  return Object.assign(wall, {
    $d: instant.toDate(),
    $x: { $timezone: timezone, $localOffset: -offset },
    clone(this: Dayjs) {
      return fromUtcFields(this, timezone, offset);
    },
  });
}

type Constructor = {
  (...args: Parameters<typeof defaultDayjs>): Dayjs;
  tz?: {
    (value: Parameters<typeof defaultDayjs>[0], timezone: string): Dayjs;
    guess?: () => string;
    setDefault?: (timezone?: string) => void;
  };
  utc?: (value?: Parameters<typeof defaultDayjs>[0]) => Dayjs;
};

declare module "@salt-ds/date-adapters" {
  interface DateFrameworkTypeMap {
    dayjs: Dayjs;
  }
}

defaultDayjs.extend(utc);
defaultDayjs.extend(timezone);
defaultDayjs.extend(weekday);
defaultDayjs.extend(localeData);

/**
 * Adapter for Day.js library, implementing the SaltDateAdapter interface.
 * Provides methods for date manipulation and formatting using Day.js.
 */
export class AdapterDayjs implements SaltDateAdapter<Dayjs, string> {
  private hasExplicitOffset = (value: string): boolean => {
    return /(?:Z|[+-]\d{2}:?\d{2})$/i.test(value);
  };

  /**
   * The Day.js instance used for date operations.
   */
  public dayjs: Constructor;

  /**
   * The locale used for date formatting.
   */
  public locale: string;

  /**
   * The name of the date library.
   */
  public lib = "dayjs";

  /**
   * Creates an instance of AdapterDayjs.
   * @param options - Adapter options including locale.
   * @param instance - The Day.js instance to use.
   */
  constructor(
    { locale }: AdapterOptions<string, typeof defaultDayjs> = {},
    instance?: Constructor,
  ) {
    this.locale = locale || "en";
    this.dayjs = instance || defaultDayjs;

    // Allow user customization
    if (!instance) {
      defaultDayjs.extend(customParseFormat);
    }
  }

  /**
   * Type guard for Dayjs object
   * @param date
   * @private
   */
  private isDayjs(date: unknown): date is Dayjs {
    return date instanceof this.dayjs().constructor;
  }

  private resolveTimezone = (timezone: Timezone): string | undefined => {
    if (timezone === "default") {
      return undefined;
    }
    if (timezone === "system") {
      return this.dayjs.tz?.guess?.() ?? defaultDayjs.tz.guess();
    }
    return timezone;
  };

  /**
   * Creates a Day.js date object in the system timezone.
   * @param value - The date string to parse.
   * @returns The parsed Day.js date object.
   */
  private createSystemDate = (value: string | undefined): Dayjs => {
    if (!this.dayjs.tz) {
      throw new Error("Salt Day.js adapter: missing timezone plugin");
    }
    const timezone = this.dayjs.tz.guess?.() ?? defaultDayjs.tz.guess();
    if (timezone !== "UTC") {
      return this.dayjs.tz(value, timezone);
    }
    return this.dayjs(value);
  };

  /**
   * Creates a Day.js date object in UTC.
   * @param value - The date string to parse.
   * @returns The parsed Day.js date object.
   * @throws Error if the UTC plugin is missing.
   */
  private createUTCDate = (value: string | undefined): Dayjs => {
    if (!this.dayjs.utc) {
      throw new Error("Salt Day.js adapter: missing UTC plugin");
    }
    return this.dayjs.utc(value);
  };

  /**
   * Creates a Day.js date object in a specified timezone.
   * @param value - The date string to parse.
   * @param timezone - The timezone to use.
   * @returns The parsed Day.js date object.
   * @throws Error if the timezone plugin is missing.
   */
  private createTZDate = (
    value: string | undefined,
    timezone: Timezone = "default",
  ): Dayjs => {
    if (!this.dayjs.tz) {
      throw new Error("Salt Day.js adapter: missing timezone plugin");
    }
    const resolvedTimezone = this.resolveTimezone(timezone);

    if (!resolvedTimezone) {
      return this.dayjs(value);
    }

    // If the value is an explicit instant (UTC 'Z' or numeric offset), keep the
    // instant and just view it in the target timezone.
    // Example: 2025-01-05T00:00:00.000Z in America/New_York is 2025-01-04 19:00 (NY)
    // and the epoch should remain 2025-01-05T00:00:00.000Z.
    if (value && this.hasExplicitOffset(value)) {
      const instant = this.dayjs.utc
        ? this.dayjs.utc(value)
        : this.dayjs(value);
      return this.zoneInstant(instant, resolvedTimezone);
    }

    // When an explicit IANA timezone is provided, interpret the input string as local time
    // in that timezone (e.g. "2025-01-05T00:00:00" in Asia/Shanghai should resolve to
    // 2025-01-04T16:00:00.000Z).
    //
    // Using `dayjs(value).tz(zone, keepLocalTime)` can keep the original instant (often UTC/system)
    // and results in ISO strings staying at 00:00Z across zones for date-only values.
    return this.dayjs.tz(value, resolvedTimezone);
  };

  /**
   * Creates a Day.js date object from a string or returns an invalid date.
   * @param value - The date string to parse.
   * @param timezone - The timezone to use (default is "default").
   * @returns The parsed Day.js date object or an invalid date object.
   */
  public date = <T extends string | undefined>(
    value?: T,
    timezone: Timezone = "default",
  ): Dayjs => {
    if (!value || !this.isValidDateString(value)) {
      return this.dayjs("Invalid Date");
    }
    let date: Dayjs;
    if (timezone === "UTC") {
      date = this.createUTCDate(value);
    } else if (timezone === "system" || timezone === "default") {
      date = this.createSystemDate(value);
    } else {
      date = this.createTZDate(value, timezone);
    }
    return date.locale(this.locale);
  };

  /**
   * Formats a Day.js date object using the specified format string.
   * Returns an empty string when null or undefined date is given.
   * @param date - The Day.js date object to format.
   * @param format - The format string to use.
   * @returns The formatted date string.
   */
  public format(
    date: Dayjs | null | undefined,
    format: RecommendedFormats = "DD MMM YYYY",
  ): string {
    if (this.isValid(date)) {
      return date.locale(this.locale).format(format);
    }
    return "";
  }

  /**
   * Compares two Day.js date objects.
   * @param dateA - The first Day.js date object.
   * @param dateB - The second Day.js date object.
   * @returns 0 if equal, 1 if dateA is after dateB, -1 if dateA is before dateB.
   */
  public compare(dateA: Dayjs, dateB: Dayjs): number {
    const isValidA = dateA.isValid();
    const isValidB = dateB.isValid();

    if (!isValidA && !isValidB) return 0;
    if (!isValidA) return -1;
    if (!isValidB) return 1;

    const timeA = dateA.utc().valueOf();
    const timeB = dateB.utc().valueOf();

    if (timeA === timeB) {
      return 0;
    }
    return timeA < timeB ? -1 : 1;
  }

  /**
   * Parses a date string using the specified format.
   * @param value - The date string to parse.
   * @param format - The format string to use.
   * @returns A DateDetail object containing the parsed date and any errors.
   */
  public parse(value: string, format: string): ParserResult<Dayjs> {
    const parsedDate = this.dayjs(value?.trim(), format, this.locale, false);
    if (parsedDate.isValid()) {
      return {
        date: parsedDate,
        value,
      };
    }
    const isDateDefined = !!value?.trim().length;
    return {
      date: this.dayjs("Invalid Date"),
      value,
      errors: [
        {
          message: isDateDefined ? "not a valid date" : "no date defined",
          type: isDateDefined
            ? DateDetailError.INVALID_DATE
            : DateDetailError.UNSET,
        },
      ],
    };
  }

  /**
   * Checks if a Day.js date object is valid.
   * @param date - The Day.js date object to check, null or undefined.
   * @returns True if the date is valid date object, false otherwise.
   */
  public isValid(date: Dayjs | null | undefined): date is Dayjs {
    return this.isDayjs(date) ? date.isValid() : false;
  }

  /**
   * Subtracts time from a Day.js date object.
   * @param date - The Day.js date object to subtract from.
   * @param duration - The duration to subtract.
   * @returns The resulting Day.js date object.
   */
  public subtract(
    date: Dayjs,
    duration: {
      days?: number;
      weeks?: number;
      months?: number;
      years?: number;
      hours?: number;
      minutes?: number;
      seconds?: number;
      milliseconds?: number;
    },
  ): Dayjs {
    return this.shift(date, duration, "subtract");
  }

  /**
   * Adds time to a Day.js date object.
   * @param date - The Day.js date object to add to.
   * @param duration - The duration to add.
   * @returns The resulting Day.js date object.
   */
  public add(
    date: Dayjs,
    duration: {
      days?: number;
      weeks?: number;
      months?: number;
      years?: number;
      hours?: number;
      minutes?: number;
      seconds?: number;
      milliseconds?: number;
    },
  ): Dayjs {
    return this.shift(date, duration, "add");
  }

  private shift(
    date: Dayjs,
    {
      days,
      weeks,
      months,
      years,
      hours,
      minutes,
      seconds,
      milliseconds,
    }: Parameters<SaltDateAdapter<Dayjs, string>["add"]>[1],
    operation: "add" | "subtract",
  ): Dayjs {
    // Resolve calendar units first. Only the remaining units represent
    // elapsed time, so a day followed by an hour can span 24 or 26 hours.
    let result = date;
    if (days || weeks || months || years) {
      result = this.applyCalendar(date, (value) => {
        if (days) value = value[operation](days, "day");
        if (weeks) value = value[operation](weeks, "week");
        if (months) value = value[operation](months, "month");
        if (years) value = value[operation](years, "year");
        return value;
      });
    }
    if (!hours && !minutes && !seconds && !milliseconds) return result;

    const timezone = this.getTimezone(result);
    const zoned = timezone !== "UTC" && timezone !== "system";
    if (zoned) result = result.utc();
    if (hours) result = result[operation](hours, "hour");
    if (minutes) result = result[operation](minutes, "minute");
    if (seconds) result = result[operation](seconds, "second");
    if (milliseconds) result = result[operation](milliseconds, "millisecond");
    return zoned ? this.zoneInstant(result, timezone) : result;
  }

  /**
   * Sets specific components of a Day.js date object.
   * @param date - The Day.js date object to modify.
   * @param components - The components to set, the month is a number (1-12).
   * @returns The resulting Day.js date object.
   */
  public set(
    date: Dayjs,
    {
      day,
      month,
      year,
      hour,
      minute,
      second,
      millisecond,
    }: {
      day?: number;
      month?: number;
      year?: number;
      hour?: number;
      minute?: number;
      second?: number;
      millisecond?: number;
    },
  ): Dayjs {
    return this.applyCalendar(date, (value) => {
      let result = value.clone();
      if (day) result = result.date(day);
      if (month) result = result.month(month - 1);
      if (year) result = result.year(year);
      if (hour !== undefined) result = result.hour(hour);
      if (minute !== undefined) result = result.minute(minute);
      if (second !== undefined) result = result.second(second);
      if (millisecond !== undefined) result = result.millisecond(millisecond);
      return result;
    });
  }

  /**
   * Get the timezone from the Day.js object
   * @param date - A Day.js object
   * @returns  'UTC' | 'system' or the IANA time zone
   */
  public getTimezone = (date: Dayjs): string => {
    if (this.dayjs.tz) {
      const zoned: ZonedDayjs = date;
      const zone = zoned.$x?.$timezone;
      if (zone) {
        return zone;
      }
    }
    if (this.dayjs.utc && date.isUTC()) {
      return "UTC";
    }
    return "system";
  };

  /**
   * Set the timezone for the Day.js object
   * @param date - A Day.js object
   * @param timezone - Timezone to set date object to
   * @returns  date object set to the timezone
   */
  public setTimezone = (date: Dayjs, timezone: Timezone): Dayjs => {
    if (this.getTimezone(date) === timezone) {
      return date;
    }
    if (timezone === "UTC") {
      // tz("UTC", true) can apply the host's DST transition a second time.
      return date.utc(true);
    }
    if (timezone === "system") {
      return date.local();
    }
    // "default" resolves to the system timezone in this adapter
    // In Salt components, user-typed dates are parsed as *naive* local wall-clock values (no timezone).
    // `setTimezone` is then used to reinterpret that wall-clock time in the chosen IANA timezone.
    // Example: user enters "05 Jan 2025" which corresponds to 2025-01-05 00:00 *in the selected
    // timezone*. For America/New_York this must serialize to 2025-01-05T05:00:00.000Z.
    //
    // Therefore we must keep the local time when assigning an IANA zone.
    return date.tz(this.resolveTimezone(timezone), true);
  };

  private zoneInstant(instant: Dayjs, timezone: string): Dayjs {
    const zoned: ZonedDayjs = instant.tz(timezone);
    // Day.js computes offsets via the host clock, which can choose the
    // wrong occurrence of a repeated hour. Keep the zone and wall time
    // while correcting any drift from the explicit instant.
    const drift = (zoned.valueOf() - instant.valueOf()) / 60_000;
    if (drift) zoned.$offset = zoned.utcOffset() + drift;

    // A jump in the host clock can shift the displayed time and offset
    // equally, leaving the epoch unchanged. Day.js can also infer UTC if
    // the host shift cancels the target offset. Allow two days for zones
    // on opposite sides of the date line.
    const time = instant.valueOf();
    const margin = 2 * 24 * 60 * 60 * 1000;
    const shift =
      new Date(time - margin).getTimezoneOffset() -
      new Date(time + margin).getTimezoneOffset();
    if (!shift) return zoned;

    // Correct only when the adjusted clock matches the target zone exactly.
    // Compare both readings in the same locale without parsing either one.
    const expected = instant
      .toDate()
      .toLocaleString("en-US", { timeZone: timezone });
    for (const delta of [-shift, shift]) {
      const offset = zoned.utcOffset() + delta;
      const wall = new Date(time + offset * 60_000);
      if (wall.toLocaleString("en-US", { timeZone: "UTC" }) === expected) {
        return fromUtcFields(instant, timezone, offset);
      }
    }
    return zoned;
  }

  private applyCalendar(
    date: Dayjs,
    change: (value: Dayjs) => Dayjs,
    boundary?: "start" | "end",
  ): Dayjs {
    const timezone = this.getTimezone(date);
    if (timezone === "UTC" || !date.isValid()) {
      return change(date);
    }
    if (timezone === "system") {
      // Native Date picks the first occurrence of a repeated hour. The same
      // clock reading may also exist with the original offset.
      const local = change(date);
      const offset = date.utcOffset();
      if (boundary || local.utcOffset() === offset) return local;
      const preferred = local.add(local.utcOffset() - offset, "minute");
      return preferred.utcOffset() === offset ? preferred : local;
    }
    if (!this.dayjs.tz) {
      throw new Error("Salt Day.js adapter: missing timezone plugin");
    }

    // Compute wall-clock fields without the host's DST rules, then recover the
    // exact instant from an offset that is valid at that local time.
    const wall = change(date.utc(true));
    if (!wall.isValid()) return wall;
    // At a repeated boundary, use the offset before the start or after the
    // end to include both occurrences. Calendar shifts prefer the input offset.
    const anchor = boundary
      ? this.zoneInstant(
          wall.add(boundary === "start" ? -1 : 1, "day"),
          timezone,
        )
      : date;
    const offset = anchor.utcOffset();
    const kept = this.zoneInstant(wall.subtract(offset, "minute"), timezone);
    if (kept.utcOffset() === offset) return kept;
    const local = this.dayjs.tz(
      wall.format("YYYY-MM-DDTHH:mm:ss.SSS"),
      timezone,
    );
    const instant = wall.subtract(local.utcOffset(), "minute");
    const zoned = this.zoneInstant(instant, timezone);
    // A nonexistent local time falls in a gap. Keep Day.js's forward shift.
    return zoned.utcOffset() === local.utcOffset()
      ? zoned
      : local.locale(date.locale());
  }

  /**
   * Checks if two Day.js date objects are the same based on the specified granularity.
   * @param dateA - The first Day.js date object.
   * @param dateB - The second Day.js date object.
   * @param granularity - The granularity to compare by ("day", "month", "year").
   * @returns True if the dates are the same, false otherwise.
   */
  public isSame(
    dateA: Dayjs,
    dateB: Dayjs,
    granularity: "day" | "month" | "year" = "day",
  ): boolean {
    const isValidA = dateA.isValid();
    const isValidB = dateB.isValid();
    if (!isValidA || !isValidB) {
      return false;
    }
    const normalizedB = this.setTimezone(dateB, this.getTimezone(dateA));
    if (granularity === "year") {
      return dateA.year() === normalizedB.year();
    }
    if (granularity === "month") {
      return (
        dateA.year() === normalizedB.year() &&
        dateA.month() === normalizedB.month()
      );
    }
    return (
      dateA.year() === normalizedB.year() &&
      dateA.month() === normalizedB.month() &&
      dateA.date() === normalizedB.date()
    );
  }

  /**
   * Gets the start of a specified time period for a Day.js date object.
   * @param date - The Day.js date object.
   * @param offset - The time period ("day", "week", "month", "year").
   * @returns The Day.js date object representing the start of the period.
   */
  public startOf(
    date: Dayjs,
    offset: "day" | "week" | "month" | "year",
  ): Dayjs {
    return this.applyCalendar(
      date.locale(this.locale),
      (value) => value.startOf(offset),
      "start",
    );
  }

  /**
   * Gets the end of a specified time period for a Day.js date object.
   * @param date - The Day.js date object.
   * @param offset - The time period ("day", "week", "month", "year").
   * @returns The Day.js date object representing the end of the period.
   */
  public endOf(date: Dayjs, offset: "day" | "week" | "month" | "year"): Dayjs {
    return this.applyCalendar(
      date.locale(this.locale),
      (value) => value.endOf(offset),
      "end",
    );
  }

  /**
   * Gets the current date with the time set to the start of the day.
   * @param timezone - Timezone, defaults to library "default"
   * @returns The current date at the start of the day.
   */
  public today(timezone: Timezone = "default"): Dayjs {
    return this.startOf(this.now(timezone), "day");
  }

  /**
   * Gets the current date and time.
   * @param timezone - Timezone, defaults to library "default"
   * @returns The current date and time.
   */
  public now(timezone: Timezone = "default"): Dayjs {
    const currentDate = this.dayjs().tz(this.resolveTimezone(timezone));
    return currentDate.locale(this.locale);
  }

  /**
   * Gets the name of the day of the week.
   * @param dow - The day of the week as a number (0-6).
   * @param format - The format for the day name ("long", "short", "narrow").
   * @returns The name of the day of the week.
   */
  public getDayOfWeekName(
    dow: number,
    format: "long" | "short" | "narrow",
  ): string {
    const date = this.dayjs().locale(this.locale).weekday(dow);
    const jsDate = date.toDate();
    const weekday: Intl.DateTimeFormatOptions["weekday"] = format;
    return new Intl.DateTimeFormat(this.locale, { weekday }).format(jsDate);
  }

  /**
   * Gets the day of the month for a Day.js date object.
   * @param date - The Day.js date object.
   * @returns The day of the month as a number (1-31).
   */
  public getDay(date: Dayjs): number {
    return date.date();
  }

  /**
   * Gets the month for a Day.js date object.
   * @param date - The Day.js date object.
   * @returns The month as a number (0-11).
   */
  public getMonth(date: Dayjs): number {
    return date.month() + 1;
  }

  /**
   * Gets the year for a Day.js date object.
   * @param date - The Day.js date object.
   * @returns The year as a number.
   */
  public getYear(date: Dayjs): number {
    return date.year();
  }

  /**
   * Gets the time components for a Day.js date object.
   * @param date - The Day.js date object.
   * @returns An object containing the hour, minute, second, and millisecond.
   */
  public getTime(date: Dayjs): TimeFields {
    return {
      hour: date.get("hour"),
      minute: date.get("minute"),
      second: date.get("second"),
      millisecond: date.get("millisecond"),
    };
  }

  /**
   * Validate date string so it can be parsed
   * @param value
   */
  public isValidDateString(value: string): boolean {
    // Attempt to parse the string as an ISO 8601 date
    const date = this.dayjs(value, { format: "YYYY-MM-DDTHH:mm:ssZ" });
    return date.isValid();
  }

  /**
   * Clone the date object
   * @param date
   */
  public clone(date: Dayjs): Dayjs {
    return date.clone();
  }

  public toJSDate = (value: Dayjs) => {
    // Dayjs timezone instances can lose the intended offset when converted via `toDate()`
    // in certain environments/bundlers because `toDate()` relies on internal Date parsing.
    // Using the epoch milliseconds is the most robust way to preserve the exact instant.
    return new Date(value.valueOf());
  };
}
