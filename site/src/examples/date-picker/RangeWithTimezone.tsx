import {
  Dropdown,
  FormField,
  FormFieldLabel,
  Option,
  StackLayout,
} from "@salt-ds/core";
import { AdapterDateFnsTZ } from "@salt-ds/date-adapters/date-fns-tz";
import { AdapterDayjs } from "@salt-ds/date-adapters/dayjs";
import { AdapterLuxon } from "@salt-ds/date-adapters/luxon";
import { AdapterMoment } from "@salt-ds/date-adapters/moment";
import {
  DatePicker,
  DatePickerHelperText,
  DatePickerOverlay,
  DatePickerRangeInput,
  DatePickerRangePanel,
  DatePickerTrigger,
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

const ZonedDatePicker = ({ timezone }: { timezone: string }) => {
  const { dateAdapter } = useLocalization();
  const [dates, setDates] = useState<{ start?: Date; end?: Date }>({});
  const [invalid, setInvalid] = useState({ start: false, end: false });
  const helperText = invalid.start
    ? "Enter a valid start date on or before the end date."
    : invalid.end
      ? "Enter a valid end date."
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
        <DatePicker
          selectionVariant="range"
          timezone={timezone}
          onSelectionChange={(_event, range, details) => {
            const { startDate, endDate } = details ?? {};
            const start = Boolean(startDate?.value && startDate.errors?.length);
            const end = Boolean(endDate?.value && endDate.errors?.length);
            setInvalid({ start, end });
            setDates({
              start:
                !start && dateAdapter.isValid(range?.startDate)
                  ? dateAdapter.toJSDate(range.startDate)
                  : undefined,
              end:
                !end && dateAdapter.isValid(range?.endDate)
                  ? dateAdapter.toJSDate(range.endDate)
                  : undefined,
            });
          }}
        >
          <DatePickerTrigger>
            <DatePickerRangeInput
              startInputProps={{ "aria-invalid": invalid.start }}
              endInputProps={{ "aria-invalid": invalid.end }}
            />
          </DatePickerTrigger>
          <DatePickerOverlay>
            <DatePickerRangePanel helperText={helperText} />
          </DatePickerOverlay>
          <DatePickerHelperText>{helperText}</DatePickerHelperText>
        </DatePicker>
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
  const picker = <ZonedDatePicker key={timezone} timezone={timezone} />;
  const pickers = {
    luxon: (
      <LocalizationProvider DateAdapter={AdapterLuxon}>
        {picker}
      </LocalizationProvider>
    ),
    moment: (
      <LocalizationProvider DateAdapter={AdapterMoment}>
        {picker}
      </LocalizationProvider>
    ),
    dayjs: (
      <LocalizationProvider DateAdapter={AdapterDayjs}>
        {picker}
      </LocalizationProvider>
    ),
    "date-fns": (
      <LocalizationProvider DateAdapter={AdapterDateFnsTZ}>
        {picker}
      </LocalizationProvider>
    ),
  };
  const [adapter, setAdapter] = useState<keyof typeof pickers>("luxon");

  return (
    <StackLayout style={{ width: "min(100%, 380px)" }}>
      <StackLayout direction="row">
        <FormField>
          <FormFieldLabel>Date adapter</FormFieldLabel>
          <Dropdown<keyof typeof pickers>
            selected={[adapter]}
            onSelectionChange={(_event, [value]) => setAdapter(value)}
          >
            {Object.keys(pickers).map((name) => (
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
      <div key={adapter}>{pickers[adapter]}</div>
    </StackLayout>
  );
};
