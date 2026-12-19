import { Button, StackLayout, Text, Toast, ToastContent } from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import { useRef, useState } from "react";

export const Success = () => {
  const [visible, setVisible] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const dismiss = () => {
    setVisible(false);
    triggerRef.current?.focus();
  };

  return (
    <StackLayout align="start">
      <Button
        ref={triggerRef}
        disabled={visible}
        focusableWhenDisabled
        onClick={() => setVisible(true)}
      >
        Show toast
      </Button>
      <div role="status">
        {visible && (
          // The container announces the message, so remove the default alert.
          <Toast status="success" role="none" style={{ maxWidth: 320 }}>
            <ToastContent>
              <Text fontWeight="bolder">File uploaded</Text>
              <div>Project plan.pdf is available on the shared drive.</div>
            </ToastContent>
            <Button
              appearance="transparent"
              aria-label="Dismiss toast"
              onClick={dismiss}
            >
              <CloseIcon aria-hidden />
            </Button>
          </Toast>
        )}
      </div>
    </StackLayout>
  );
};
