import {
  OnSolidButton,
  StackLayout,
  SystemStatus,
  SystemStatusActions,
  SystemStatusContent,
  useId,
} from "@salt-ds/core";
import { useState } from "react";

export const Interactive = () => {
  const [expanded, setExpanded] = useState(false);
  const detailsId = useId();

  return (
    <StackLayout gap={1} style={{ width: "100%" }}>
      <SystemStatus status="warning" role="region" aria-label="System status">
        <SystemStatusContent>
          Some services are running slower than usual.
        </SystemStatusContent>
        <SystemStatusActions>
          <OnSolidButton
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Hide status" : "View status"}
          </OnSolidButton>
        </SystemStatusActions>
      </SystemStatus>
      <div id={detailsId} hidden={!expanded}>
        Payment history may take a minute to load. You can still send payments.
      </div>
    </StackLayout>
  );
};
