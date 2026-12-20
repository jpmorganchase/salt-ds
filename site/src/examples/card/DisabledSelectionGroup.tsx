import {
  H3,
  InteractableCard,
  InteractableCardGroup,
  RadioButtonIcon,
  StackLayout,
  useId,
} from "@salt-ds/core";

export const DisabledSelectionGroup = () => {
  const labelId = useId();
  const selected = "Credit card";

  return (
    <StackLayout>
      <H3 id={labelId}>Payment method</H3>
      <InteractableCardGroup
        aria-labelledby={labelId}
        disabled
        value={selected}
      >
        {["Credit card", "Bank wire", "Cryptocurrency"].map((method) => (
          <InteractableCard key={method} value={method}>
            <StackLayout gap={1} direction="row">
              <RadioButtonIcon
                aria-hidden
                disabled
                checked={selected === method}
              />
              {method}
            </StackLayout>
          </InteractableCard>
        ))}
      </InteractableCardGroup>
    </StackLayout>
  );
};
