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
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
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
  const [date, setDate] = useState<Date>();
  const [invalid, setInvalid] = useState(false);
  const helperText = invalid
    ? "Enter a valid date, for example 10 Jun 2024."
    : "Choose a date to compare time zones.";
  const timeZone =
    timezone === "default" || timezone === "system" ? undefined : timezone;
  const format = (zone?: string) =>
    date?.toLocaleString(undefined, {
      timeZone: zone,
      dateStyle: "long",
      timeStyle: "short",
    });

  return (
    <>
      <FormField validationStatus={invalid ? "error" : undefined}>
        <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
        <DatePicker
          selectionVariant="single"
          timezone={timezone}
          onSelectionChange={(_event, selection, details) => {
            setInvalid(Boolean(details?.value && details.errors?.length));
            setDate(
              dateAdapter.isValid(selection)
                ? dateAdapter.toJSDate(selection)
                : undefined,
            );
          }}
        >
          <DatePickerTrigger>
            <DatePickerSingleInput />
          </DatePickerTrigger>
          <DatePickerOverlay>
            <DatePickerSingleGridPanel helperText={helperText} />
          </DatePickerOverlay>
          <DatePickerHelperText>{helperText}</DatePickerHelperText>
        </DatePicker>
      </FormField>
      <div aria-live="polite">
        {date && (
          <dl>
            <dt>
              {timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone}
            </dt>
            <dd>{format(timeZone)}</dd>
            <dt>Your local time</dt>
            <dd>{format()}</dd>
            <dt>UTC (ISO 8601)</dt>
            <dd>{date.toISOString()}</dd>
          </dl>
        )}
      </div>
    </>
  );
};

export const SingleWithTimezone = () => {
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
