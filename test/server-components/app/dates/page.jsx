import {
  Calendar,
  CalendarGrid,
  CalendarNavigation,
} from "@salt-ds/date-components";
import { DateProvider } from "./DateProvider";

export default function DatesPage() {
  return (
    <DateProvider>
      <Calendar selectionVariant="single" timezone="UTC">
        <CalendarNavigation />
        <CalendarGrid />
      </Calendar>
    </DateProvider>
  );
}
