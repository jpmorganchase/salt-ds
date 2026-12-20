import {
  Button,
  Card,
  Collapsible,
  CollapsiblePanel,
  CollapsibleTrigger,
  H3,
  SaltProviderNext,
  StackLayout,
  Text,
} from "@salt-ds/core";
import type { ReactElement } from "react";

export const BrandTheme = (): ReactElement => {
  return (
    <SaltProviderNext
      accent="teal"
      corner="rounded"
      headingFont="Amplitude"
      actionFont="Amplitude"
    >
      <Card>
        <StackLayout gap={1}>
          <H3>Scheduled payment</H3>
          <Collapsible>
            <CollapsibleTrigger>
              <Button appearance="solid" sentiment="accented">
                Payment details
              </Button>
            </CollapsibleTrigger>
            <CollapsiblePanel>
              <Text as="p">$250.00 due on June 12</Text>
            </CollapsiblePanel>
          </Collapsible>
        </StackLayout>
      </Card>
    </SaltProviderNext>
  );
};
