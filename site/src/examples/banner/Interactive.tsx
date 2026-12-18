import { Banner, BannerContent, Link } from "@salt-ds/core";

export const Interactive = () => (
  <Banner status="info">
    <BannerContent>
      A new version of Salt is available.{" "}
      <Link href="https://github.com/jpmorganchase/salt-ds/releases">
        Review the release notes
      </Link>{" "}
      before upgrading.
    </BannerContent>
  </Banner>
);
