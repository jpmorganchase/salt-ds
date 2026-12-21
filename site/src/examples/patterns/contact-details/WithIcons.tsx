import { Avatar, GridLayout, StackLayout, Text } from "@salt-ds/core";
import { Fragment } from "react";
import { basicContact } from "./ContactDetails";

const persona = "/img/examples/avatar.png";

export const WithIcons = ({ avatarSrc = persona }) => {
  return (
    <StackLayout
      direction={"row"}
      gap={2}
      style={{
        width: "max-content",
        maxWidth: "100%",
      }}
    >
      <Avatar aria-hidden src={avatarSrc} size={2} />
      <StackLayout direction="column" gap={1} style={{ minWidth: 0 }}>
        <StackLayout direction={"column"} gap={0.5}>
          <Text styleAs="h2">{basicContact.primary}</Text>
          <StackLayout direction={"column"} gap={0}>
            <Text styleAs="h4">{basicContact.secondary}</Text>
            <Text styleAs="h4">{basicContact.tertiary}</Text>
          </StackLayout>
        </StackLayout>
        <GridLayout
          as="dl"
          columns="max-content minmax(0, 1fr)"
          rows="auto"
          columnGap={2}
          rowGap={0.5}
        >
          {basicContact.metadata.map(({ label, icon, value }) => (
            <Fragment key={label}>
              <Text as="dt" color="secondary">
                {icon}
                <span className="salt-visuallyHidden">{label}</span>
              </Text>
              <Text as="dd" style={{ margin: 0, overflowWrap: "anywhere" }}>
                {value}
              </Text>
            </Fragment>
          ))}
        </GridLayout>
      </StackLayout>
    </StackLayout>
  );
};
