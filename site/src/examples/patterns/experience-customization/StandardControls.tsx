import { useState } from "react";
import { RegionalSettingsContent } from "./RegionalSettingsContent";
import type { ECFormData } from "./types";

export const initialFormData: ECFormData = {
  // Foundation
  displayDensity: "",
  acceptTerms: false,
  // Regional
  region: "",
  publicHolidayCalendar: "",
  firstDayOfWeek: "sunday",
  timeFormat: "12-hour",
  measurementSystem: "metric",
  // Data format
  stockNameDisplay: "fullNameTicker",
  exchangeAndRegionDisplay: "both",
  visibleMetrics: "lastPrice",
  performanceChart: true,
  // Notifications
  position: "top-right",
  autoDismiss: false,
  extendDisplayTime: false,
};

export const StandardControls = () => {
  const [formData, setFormData] = useState<ECFormData>({ ...initialFormData });

  const handleSelectChange = (value: string, name: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <div style={{ maxWidth: 700 }}>
      <RegionalSettingsContent
        formData={formData}
        handleSelectChange={handleSelectChange}
        stepFieldValidation={{}}
      />
    </div>
  );
};
