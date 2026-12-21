import { Button, FlexLayout, useResponsiveProp } from "@salt-ds/core";

interface WizardActionsProps {
  nextLabel: string;
  onNext: () => void;
  onPrevious?: () => void;
  onCancel: () => void;
  onReset?: () => void;
}

export const WizardActions = ({
  nextLabel,
  onNext,
  onPrevious,
  onCancel,
  onReset,
}: WizardActionsProps) => {
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const reset = onReset && (
    <Button
      key="reset"
      sentiment="accented"
      appearance="transparent"
      onClick={onReset}
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
    >
      Reset to default
    </Button>
  );
  const cancel = (
    <Button
      key="cancel"
      sentiment="accented"
      appearance="transparent"
      onClick={onCancel}
    >
      Cancel
    </Button>
  );
  const previous = onPrevious && (
    <Button
      key="previous"
      sentiment="accented"
      appearance="bordered"
      onClick={onPrevious}
    >
      Previous
    </Button>
  );
  const next = (
    <Button key="next" sentiment="accented" onClick={onNext}>
      {nextLabel}
    </Button>
  );

  return (
    <FlexLayout
      direction={stackActions ? "column" : "row"}
      gap={1}
      justify="end"
      style={{ width: "100%" }}
    >
      {stackActions
        ? [next, previous, cancel, reset]
        : [reset, cancel, previous, next]}
    </FlexLayout>
  );
};
