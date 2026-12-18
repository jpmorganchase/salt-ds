import { Banner, BannerContent } from "@salt-ds/core";

export const Error = () => (
  <Banner status="error" role="alert">
    <BannerContent>
      Your session expired before we could save. Your draft is still here. Sign
      in again to save your changes.
    </BannerContent>
  </Banner>
);
