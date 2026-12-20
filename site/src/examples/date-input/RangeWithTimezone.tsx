import {
  Dropdown,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Option,
  StackLayout,
} from "@salt-ds/core";
import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { AdapterDayjs } from "@salt-ds/date-adapters/dayjs";
import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { AdapterMoment } from "@salt-ds/date-adapters/moment";
import {
  DateInputRange,
  LocalizationProvider,
  useLocalization,
} from "@salt-ds/date-components";
import { useState } from "react";

const timezones = [
  "default",
  "system",
  "UTC",
  "America/New_York",
  "Europe/London",
  "Asia/Shanghai",
  "Asia/Kolkata",
];

const ZonedDateInput = ({ timezone }: { timezone: string }) => {
  const { dateAdapter } = useLocalization();
  const [dates, setDates] = useState<{ start?: Date; end?: Date }>({});
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date, for example 14 Jun 2024."
      : "Enter both dates to compare time zones.";
  const timeZone =
    timezone === "default" || timezone === "system" ? undefined : timezone;
  const format = (date: Date, zone?: string) =>
    date.toLocaleString(undefined, {
      timeZone: zone,
      dateStyle: "long",
      timeStyle: "short",
    });

  return (
    <>
      <FormField
        validationStatus={invalid.start || invalid.end ? "error" : undefined}
      >
        <FormFieldLabel>Reporting period (DD MMM YYYY)</FormFieldLabel>
        <DateInputRange
          startInputProps={{ "aria-invalid": invalid.start }}
          endInputProps={{ "aria-invalid": invalid.end }}
          timezone={timezone}
          onDateChange={(_event, range, { startDate, endDate }) => {
            const start = dateAdapter.isValid(range?.startDate)
              ? dateAdapter.toJSDate(range.startDate)
              : undefined;
            const end = dateAdapter.isValid(range?.endDate)
              ? dateAdapter.toJSDate(range.endDate)
              : undefined;
            const reversed = Boolean(start && end && start > end);
            setInvalid({
              start:
                reversed ||
                Boolean(startDate?.value && startDate.errors?.length),
              end: Boolean(endDate?.value && endDate.errors?.length),
            });
            setDates(reversed ? {} : { start, end });
          }}
        />
        <FormFieldHelperText>{helperText}</FormFieldHelperText>
      </FormField>
      <div aria-live="polite">
        {(["start", "end"] as const).map((key) => {
          const date = dates[key];
          return (
            date && (
              <div key={key}>
                <strong>{key === "start" ? "Start date" : "End date"}</strong>
                <dl>
                  <dt>
                    {timeZone ??
                      Intl.DateTimeFormat().resolvedOptions().timeZone}
                  </dt>
                  <dd>{format(date, timeZone)}</dd>
                  <dt>Your local time</dt>
                  <dd>{format(date)}</dd>
                  <dt>UTC (ISO 8601)</dt>
                  <dd>{date.toISOString()}</dd>
                </dl>
              </div>
            )
          );
        })}
      </div>
    </>
  );
};

export const RangeWithTimezone = () => {
  const [timezone, setTimezone] = useState("default");
  const input = <ZonedDateInput key={timezone} timezone={timezone} />;
  const inputs = {
    luxon: (
      <LocalizationProvider DateAdapter={AdapterLuxon}>
        {input}
      </LocalizationProvider>
    ),
    moment: (
      <LocalizationProvider DateAdapter={AdapterMoment}>
        {input}
      </LocalizationProvider>
    ),
    dayjs: (
      <LocalizationProvider DateAdapter={AdapterDayjs}>
        {input}
      </LocalizationProvider>
    ),
    "date-fns": (
      <LocalizationProvider DateAdapter={AdapterDateFnsTZ}>
        {input}
      </LocalizationProvider>
    ),
  };
  const [adapter, setAdapter] = useState<keyof typeof inputs>("luxon");

  return (
    <StackLayout style={{ width: "min(100%, 380px)" }}>
      <StackLayout direction="row">
        <FormField>
          <FormFieldLabel>Date adapter</FormFieldLabel>
          <Dropdown<keyof typeof inputs>
            selected={[adapter]}
            onSelectionChange={(_event, [value]) => setAdapter(value)}
          >
            {Object.keys(inputs).map((name) => (
              <Option value={name} key={name} />
            ))}
          </Dropdown>
        </FormField>
        <FormField>
          <FormFieldLabel>Time zone</FormFieldLabel>
          <Dropdown
            selected={[timezone]}
            onSelectionChange={(_event, [value]) => setTimezone(value)}
          >
            {timezones.map((zone) => (
              <Option key={zone} value={zone} />
            ))}
          </Dropdown>
        </FormField>
      </StackLayout>
      <div key={adapter}>{inputs[adapter]}</div>
    </StackLayout>
  );
};
