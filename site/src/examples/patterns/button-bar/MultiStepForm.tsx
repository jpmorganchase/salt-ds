import {
  Button,
  FlexLayout,
  StackLayout,
  useResponsiveProp,
} from "@salt-ds/core";
import { formFields } from "./SingleStepForm";

export const MultiStepForm = () => {
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const previous = (
    <Button key="previous" appearance="bordered">
      Previous
    </Button>
  );
  const cancel = (
    <Button key="cancel" appearance="transparent">
      Cancel
    </Button>
  );
  const next = (
    <Button key="next" sentiment="accented">
      Next
    </Button>
  );

  return (
    <StackLayout style={{ width: "330px" }}>
      {formFields}
      <FlexLayout
        direction={stackActions ? "column" : "row"}
        gap={1}
        justify="end"
      >
        {stackActions ? [next, previous, cancel] : [cancel, previous, next]}
      </FlexLayout>
    </StackLayout>
  );
};
