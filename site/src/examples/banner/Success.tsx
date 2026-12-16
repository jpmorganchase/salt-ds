import {
  Banner,
  BannerActions,
  BannerContent,
  Button,
  StackLayout,
} from "@salt-ds/core";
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
    <StackLayout align="start" style={{ width: "100%" }}>
      <Button
        ref={triggerRef}
        disabled={visible}
        focusableWhenDisabled
        onClick={() => setVisible(true)}
      >
        Show banner
      </Button>
      {/* Keep the live region mounted between messages. */}
      <div role="status" style={{ width: "100%" }}>
        {visible && (
          <Banner status="success">
            <BannerContent>Your contact details have been saved.</BannerContent>
            <BannerActions>
              <Button
                appearance="transparent"
                aria-label="Dismiss banner"
                onClick={dismiss}
              >
                <CloseIcon aria-hidden />
              </Button>
            </BannerActions>
          </Banner>
        )}
      </div>
    </StackLayout>
  );
};
