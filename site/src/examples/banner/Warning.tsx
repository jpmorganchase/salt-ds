import { Banner, BannerContent } from "@salt-ds/core";

export const Warning = () => (
  <Banner status="warning">
    <BannerContent>
      Your connection is unstable. Keep this tab open until your changes have
      been saved.
    </BannerContent>
  </Banner>
);
