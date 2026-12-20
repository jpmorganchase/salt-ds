import {
  FormField,
  FormFieldLabel,
  Input,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { CallIcon, FilterIcon } from "@salt-ds/icons";

export const StaticAdornments = () => (
  <StackLayout style={{ width: "100%", maxWidth: 280 }}>
    <FormField>
      <FormFieldLabel>Filter accounts</FormFieldLabel>
      <Input
        startAdornment={<FilterIcon aria-hidden />}
        defaultValue="Business"
      />
    </FormField>
    <FormField>
      <FormFieldLabel>Phone number (+1)</FormFieldLabel>
      <Input
        variant="secondary"
        startAdornment={
          <>
            <CallIcon aria-hidden />
            <Text aria-hidden>+1</Text>
          </>
        }
        inputProps={{ type: "tel" }}
        defaultValue="202 555 0142"
      />
    </FormField>
    <FormField>
      <FormFieldLabel>Amount (USD)</FormFieldLabel>
      <Input
        endAdornment={<Text aria-hidden>USD</Text>}
        inputProps={{ inputMode: "decimal" }}
        defaultValue="125.00"
      />
    </FormField>
    <FormField>
      <FormFieldLabel>Discount (percent)</FormFieldLabel>
      <Input
        variant="secondary"
        endAdornment={<Text aria-hidden>%</Text>}
        inputProps={{ inputMode: "decimal" }}
        defaultValue="10"
      />
    </FormField>
  </StackLayout>
);
