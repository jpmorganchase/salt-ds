import {
  Dropdown,
  FormField,
  FormFieldLabel,
  Option,
  StackLayout,
} from "@salt-ds/core";
import {
  DatePicker,
  DatePickerOverlay,
  DatePickerSingleGridPanel,
  DatePickerSingleInput,
  DatePickerTrigger,
} from "@salt-ds/date-components";
import { useState } from "react";

const counts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] as const;
type Count = (typeof counts)[number];

export const SingleGridPanel = () => {
  const [columns, setColumns] = useState<Count>(2);
  const [months, setMonths] = useState<Count>(2);
  const [step, setStep] = useState<Count>(1);
  const controls = [
    ["Columns", columns, setColumns],
    ["Months", months, setMonths],
    ["Months per step", step, setStep],
  ] as const;

  return (
    <StackLayout>
      <StackLayout direction="row">
        {controls.map(([label, value, setValue]) => (
          <FormField key={label}>
            <FormFieldLabel>{label}</FormFieldLabel>
            <Dropdown<Count>
              selected={[value]}
              onSelectionChange={(_event, [count]) => setValue(count)}
            >
              {counts.map((count) => (
                <Option value={count} key={count} />
              ))}
            </Dropdown>
          </FormField>
        ))}
      </StackLayout>
      <FormField>
        <FormFieldLabel>Select a date (DD MMM YYYY)</FormFieldLabel>
        <DatePicker selectionVariant="single">
          <DatePickerTrigger>
            <DatePickerSingleInput />
          </DatePickerTrigger>
          <DatePickerOverlay>
            <DatePickerSingleGridPanel
              columns={columns}
              numberOfVisibleMonths={months}
              CalendarNavigationProps={{ step }}
            />
          </DatePickerOverlay>
        </DatePicker>
      </FormField>
    </StackLayout>
  );
};
