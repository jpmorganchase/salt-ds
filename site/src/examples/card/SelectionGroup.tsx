import {
  CardContent,
  H3,
  InteractableCard,
  InteractableCardGroup,
  type InteractableCardValue,
  RadioButtonIcon,
  StackLayout,
  Text,
  useId,
} from "@salt-ds/core";
import { BankIcon, CreditCardIcon, DiamondIcon } from "@salt-ds/icons";
import { useState } from "react";

const methods = [
  {
    id: "card",
    label: "Credit card",
    description: "Use a saved card.",
    Icon: CreditCardIcon,
  },
  {
    id: "wire",
    label: "Bank wire",
    description: "Transfer from your bank.",
    Icon: BankIcon,
  },
  {
    id: "crypto",
    label: "Cryptocurrency",
    description: "Pay from your wallet.",
    Icon: DiamondIcon,
  },
];

export const SelectionGroup = () => {
  const labelId = useId();
  const [selected, setSelected] = useState<InteractableCardValue>("card");

  return (
    <StackLayout>
      <H3 id={labelId}>Payment method</H3>
      <InteractableCardGroup
        aria-labelledby={labelId}
        value={selected}
        onChange={(_event, value) => setSelected(value)}
      >
        {methods.map(({ id, label, description, Icon }) => (
          <InteractableCard key={id} value={id} style={{ width: 220 }}>
            <CardContent>
              <StackLayout gap={1}>
                <StackLayout gap={1} direction="row" align="center">
                  <Icon size={2} aria-hidden />
                  <H3>{label}</H3>
                </StackLayout>
                <StackLayout gap={1} direction="row">
                  <RadioButtonIcon aria-hidden checked={selected === id} />
                  <Text>{description}</Text>
                </StackLayout>
              </StackLayout>
            </CardContent>
          </InteractableCard>
        ))}
      </InteractableCardGroup>
    </StackLayout>
  );
};
