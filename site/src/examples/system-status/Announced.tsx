import {
  Button,
  OnSolidButton,
  StackLayout,
  SystemStatus,
  SystemStatusActions,
  SystemStatusContent,
} from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import { useRef, useState } from "react";

export const Announced = () => {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleDismiss = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <StackLayout gap={3} align="center" style={{ width: "100%" }}>
      <Button
        ref={triggerRef}
        disabled={open}
        focusableWhenDisabled
        onClick={() => setOpen(true)}
      >
        Show system status
      </Button>
      {/* Always mounted so screen readers announce content added to it. */}
      <div role="status" style={{ width: "100%" }}>
        {open && (
          <SystemStatus status="warning">
            <SystemStatusContent>
              Some services are running slower than usual. We're working to
              restore full performance.
            </SystemStatusContent>
            <SystemStatusActions>
              <OnSolidButton
                aria-label="Dismiss system status"
                onClick={handleDismiss}
              >
                <CloseIcon aria-hidden />
              </OnSolidButton>
            </SystemStatusActions>
          </SystemStatus>
        )}
      </div>
    </StackLayout>
  );
};
