import { InteractableCard, StackLayout, Text, useId } from "@salt-ds/core";
import { useState } from "react";

export const InteractableCardExample = () => {
  const [expanded, setExpanded] = useState(false);
  const productsId = useId();

  return (
    <StackLayout gap={1} style={{ width: 260 }}>
      <InteractableCard
        accent="top"
        aria-expanded={expanded}
        aria-controls={productsId}
        onClick={() => setExpanded(!expanded)}
      >
        <Text as="p">
          {expanded ? "Hide" : "View"} sustainable investing products
        </Text>
      </InteractableCard>
      <ul id={productsId} hidden={!expanded}>
        <li>Green bonds</li>
        <li>Clean energy funds</li>
      </ul>
    </StackLayout>
  );
};
