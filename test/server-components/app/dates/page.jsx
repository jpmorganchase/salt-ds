import {
  Calendar,
  CalendarGrid,
  CalendarNavigation,
} from "@salt-ds/date-components";
import { DateProvider } from "./DateProvider";

export default function DatesPage() {
  return (
    <>
      {["boundary", "sameMonth"].map((testCase) => (
        <DateProvider key={testCase} testCase={testCase}>
          <Calendar selectionVariant="single" timezone="UTC">
            <CalendarNavigation />
            <CalendarGrid />
          </Calendar>
        </DateProvider>
      ))}
    </>
  );
}
