import { Banner, BannerContent, StackLayout, Text } from "@salt-ds/core";

export const MultilineBanners = () => (
  <Banner status="error">
    <BannerContent>
      <StackLayout gap={1}>
        <Text fontWeight="bolder">We couldn't import the transactions</Text>
        <Text>
          Rows 4 and 7 are missing a trade date. Add both dates to the file and
          upload it again. No transactions have been added.
        </Text>
      </StackLayout>
    </BannerContent>
  </Banner>
);
