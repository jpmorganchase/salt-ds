import {
  Banner,
  BannerContent,
  H1,
  OnSolidButton,
  StackLayout,
  SystemStatus,
  SystemStatusActions,
  SystemStatusContent,
} from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import { useRef, useState } from "react";

export const Placement = () => {
  const [visible, setVisible] = useState(true);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const dismiss = () => {
    setVisible(false);
    headingRef.current?.focus();
  };

  return (
    <StackLayout gap={0} style={{ width: "100%" }}>
      {visible && (
        <SystemStatus role="region" aria-label="System status">
          <SystemStatusContent>
            New features are available. Refresh the page to start using them.
          </SystemStatusContent>
          <SystemStatusActions>
            <OnSolidButton aria-label="Dismiss system status" onClick={dismiss}>
              <CloseIcon aria-hidden />
            </OnSolidButton>
          </SystemStatusActions>
        </SystemStatus>
      )}
      <StackLayout
        style={{
          padding: "var(--salt-spacing-300) var(--salt-layout-page-margin)",
        }}
      >
        <H1 styleAs="display2" ref={headingRef} tabIndex={-1}>
          Payment activity
        </H1>
        <Banner status="warning" variant="secondary">
          <BannerContent>
            You have outstanding checks more than 30 days old. Review to prevent
            fraud.
          </BannerContent>
        </Banner>
      </StackLayout>
    </StackLayout>
  );
};
