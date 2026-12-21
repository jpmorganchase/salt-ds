import {
  Avatar,
  Banner,
  BannerContent,
  Card,
  CardContent,
  CheckboxIcon,
  H3,
  InteractableCard,
  InteractableCardGroup,
  type InteractableCardValue,
  RadioButtonIcon,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { BankIcon, CreditCardIcon, DiamondIcon } from "@salt-ds/icons";
import type { Meta, StoryFn } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import { useState } from "react";

import persona1 from "../../assets/avatar.png";
import persona2 from "../../assets/avatar2.png";
import persona3 from "../../assets/avatar3.png";
import exampleImage from "../../assets/exampleImage1x.png";

export default {
  title: "Patterns/Selectable Card",
} as Meta;

export const SingleSelection: StoryFn<typeof InteractableCard> = (args) => {
  const [selected, setSelected] = useState<InteractableCardValue>();

  return (
    <InteractableCardGroup
      aria-label="Payment method"
      onChange={(_event, value) => {
        setSelected(value);
      }}
    >
      <InteractableCard {...args} value="card" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <CreditCardIcon
              aria-hidden
              style={
                {
                  "--saltIcon-size": "var(--salt-text-h3-fontSize)",
                } as CSSProperties
              }
            />
            <H3>Credit Card</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <RadioButtonIcon aria-hidden checked={selected === "card"} />
            <Text>Make a payment by credit or debit card</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
      <InteractableCard value="wire" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <BankIcon
              aria-hidden
              style={
                {
                  "--saltIcon-size": "var(--salt-text-h3-fontSize)",
                } as CSSProperties
              }
            />
            <H3>Bank wire</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <RadioButtonIcon aria-hidden checked={selected === "wire"} />
            <Text>Make a payment by wire transfer</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
    </InteractableCardGroup>
  );
};

export const MultipleSelection: StoryFn<typeof InteractableCard> = (args) => {
  const [selected, setSelected] = useState<InteractableCardValue>();

  return (
    <InteractableCardGroup
      aria-label="Business owners"
      onChange={(_event, value) => {
        setSelected(value);
      }}
      multiSelect
    >
      <InteractableCard {...args} value="jane-doe" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <Avatar
              aria-hidden
              src={persona1}
              style={
                {
                  "--saltAvatar-size": "var(--salt-text-h3-lineHeight)",
                } as CSSProperties
              }
            />
            <H3>Jane Doe</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <CheckboxIcon
              aria-hidden
              checked={selected?.includes("jane-doe")}
            />
            <Text>Add as business owner</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
      <InteractableCard value="tom-roberts" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <Avatar
              aria-hidden
              src={persona2}
              style={
                {
                  "--saltAvatar-size": "var(--salt-text-h3-lineHeight)",
                } as CSSProperties
              }
            />
            <H3>Tom Roberts</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <CheckboxIcon
              aria-hidden
              checked={selected?.includes("tom-roberts")}
            />
            <Text>Add as business owner</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
      <InteractableCard value="ray-smith" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <Avatar
              aria-hidden
              src={persona3}
              style={
                {
                  "--saltAvatar-size": "var(--salt-text-h3-lineHeight)",
                } as CSSProperties
              }
            />
            <H3>Ray Smith</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <CheckboxIcon
              aria-hidden
              checked={selected?.includes("ray-smith")}
            />
            <Text>Add as business owner</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
    </InteractableCardGroup>
  );
};

export const Image: StoryFn<typeof InteractableCard> = (args) => {
  const [selected, setSelected] = useState<InteractableCardValue>();

  return (
    <InteractableCardGroup
      aria-label="Payment method"
      onChange={(_event, value) => {
        setSelected(value);
      }}
    >
      <InteractableCard {...args} value="crypto" style={{ width: "260px" }}>
        <img
          aria-hidden
          alt=""
          src={exampleImage}
          style={{ display: "block", width: "100%" }}
        />
        <CardContent>
          <StackLayout gap={1}>
            <H3>Cryptocurrency</H3>
            <StackLayout direction="row" gap={1}>
              <RadioButtonIcon aria-hidden checked={selected === "crypto"} />
              <Text>Make a payment by crypto</Text>
            </StackLayout>
          </StackLayout>
        </CardContent>
      </InteractableCard>
    </InteractableCardGroup>
  );
};

export const Disabled: StoryFn<typeof InteractableCard> = (args) => {
  return (
    <InteractableCardGroup
      aria-label="Payment method"
      disabled
      defaultValue="card"
    >
      <InteractableCard {...args} value="card" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <CreditCardIcon
              aria-hidden
              style={
                {
                  "--saltIcon-size": "var(--salt-text-h3-fontSize)",
                } as CSSProperties
              }
            />
            <H3>Credit Card</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <RadioButtonIcon aria-hidden checked />
            <Text>Make a payment by credit or debit card</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
      <InteractableCard value="wire" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <BankIcon
              aria-hidden
              style={
                {
                  "--saltIcon-size": "var(--salt-text-h3-fontSize)",
                } as CSSProperties
              }
            />
            <H3>Bank wire</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <RadioButtonIcon aria-hidden />
            <Text>Make a payment by wire transfer</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
      <InteractableCard value="crypto" style={{ width: "180px" }}>
        <StackLayout gap={1}>
          <StackLayout gap={1} direction="row" align="center">
            <DiamondIcon
              aria-hidden
              style={
                {
                  "--saltIcon-size": "var(--salt-text-h3-fontSize)",
                } as CSSProperties
              }
            />
            <H3>Cryptocurrency</H3>
          </StackLayout>
          <StackLayout direction="row" gap={1}>
            <RadioButtonIcon aria-hidden />
            <Text>Make a payment by crypto</Text>
          </StackLayout>
        </StackLayout>
      </InteractableCard>
    </InteractableCardGroup>
  );
};

export const Validation: StoryFn<typeof InteractableCard> = (args) => {
  const [selected, setSelected] = useState<InteractableCardValue>();

  return (
    <StackLayout gap={2}>
      {!selected?.length && (
        <Banner status="error">
          <BannerContent>
            A selection is required. Please choose an option.
          </BannerContent>
        </Banner>
      )}
      <InteractableCardGroup
        aria-label="Business owners"
        onChange={(_event, value) => {
          setSelected(value);
        }}
        multiSelect
      >
        <InteractableCard {...args} value="jane-doe" style={{ width: "180px" }}>
          <StackLayout
            align="center"
            style={{ paddingTop: "var(--salt-spacing-200)" }}
          >
            <Avatar aria-hidden size={3} name="Jane Doe" src={persona1} />
          </StackLayout>
          <CardContent>
            <StackLayout gap={1}>
              <H3>Jane Doe</H3>
              <StackLayout direction="row" gap={1}>
                <CheckboxIcon
                  aria-hidden
                  checked={selected?.includes("jane-doe")}
                />
                <Text>Add as business owner</Text>
              </StackLayout>
            </StackLayout>
          </CardContent>
        </InteractableCard>
        <InteractableCard value="tom-roberts" style={{ width: "180px" }}>
          <StackLayout
            align="center"
            style={{ paddingTop: "var(--salt-spacing-200)" }}
          >
            <Avatar aria-hidden size={3} name="Tom Roberts" src={persona2} />
          </StackLayout>
          <CardContent>
            <StackLayout gap={1}>
              <H3>Tom Roberts</H3>
              <StackLayout direction="row" gap={1}>
                <CheckboxIcon
                  aria-hidden
                  checked={selected?.includes("tom-roberts")}
                />
                <Text>Add as business owner</Text>
              </StackLayout>
            </StackLayout>
          </CardContent>
        </InteractableCard>
        <InteractableCard value="ray-smith" style={{ width: "180px" }}>
          <StackLayout
            align="center"
            style={{ paddingTop: "var(--salt-spacing-200)" }}
          >
            <Avatar aria-hidden size={3} name="Ray Smith" src={persona3} />
          </StackLayout>
          <CardContent>
            <StackLayout gap={1}>
              <H3>Ray Smith</H3>
              <StackLayout direction="row" gap={1}>
                <CheckboxIcon
                  aria-hidden
                  checked={selected?.includes("ray-smith")}
                />
                <Text>Add as business owner</Text>
              </StackLayout>
            </StackLayout>
          </CardContent>
        </InteractableCard>
      </InteractableCardGroup>
    </StackLayout>
  );
};

export const ReadOnly: StoryFn = () => {
  return (
    <StackLayout direction="row">
      <Card
        style={{
          width: "250px",
        }}
      >
        <CardContent>
          <StackLayout gap={1}>
            <StackLayout gap={1} direction="row" align="center">
              <Avatar
                aria-hidden
                src={persona1}
                style={
                  {
                    "--saltAvatar-size": "var(--salt-text-h3-lineHeight)",
                  } as CSSProperties
                }
              />
              <H3>Jane Doe</H3>
            </StackLayout>
            <StackLayout direction="row" align="center" gap={1}>
              <CheckboxIcon aria-hidden readOnly checked />
              <Text>Selected as a business owner</Text>
            </StackLayout>
          </StackLayout>
        </CardContent>
      </Card>
      <Card style={{ width: "250px" }}>
        <CardContent>
          <StackLayout gap={1}>
            <StackLayout gap={1} direction="row" align="center">
              <Avatar
                aria-hidden
                src={persona2}
                style={
                  {
                    "--saltAvatar-size": "var(--salt-text-h3-lineHeight)",
                  } as CSSProperties
                }
              />
              <H3>Tom Roberts</H3>
            </StackLayout>
            <StackLayout direction="row" align="center" gap={1}>
              <CheckboxIcon aria-hidden readOnly />
              <Text>Not selected as a business owner</Text>
            </StackLayout>
          </StackLayout>
        </CardContent>
      </Card>
    </StackLayout>
  );
};
