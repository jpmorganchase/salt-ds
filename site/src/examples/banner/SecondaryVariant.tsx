import { Banner, BannerContent, StackLayout } from "@salt-ds/core";
import type { ReactElement } from "react";

export const SecondaryVariant = (): ReactElement => (
  <StackLayout>
    <Banner variant="secondary" status="info">
      <BannerContent>
        Exported reports are available in Downloads for 30 days.
      </BannerContent>
    </Banner>
    <Banner variant="secondary" status="error">
      <BannerContent>
        We couldn't save your changes. Check your connection and try saving
        again.
      </BannerContent>
    </Banner>
    <Banner variant="secondary" status="warning">
      <BannerContent>
        Your connection is unstable. Keep this tab open until your changes have
        been saved.
      </BannerContent>
    </Banner>
    <Banner variant="secondary" status="success">
      <BannerContent>Your contact details have been saved.</BannerContent>
    </Banner>
  </StackLayout>
);
