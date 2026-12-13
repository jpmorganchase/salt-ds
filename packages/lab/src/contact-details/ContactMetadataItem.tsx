import { makePrefixer, Text } from "@salt-ds/core";
import type { IconProps } from "@salt-ds/icons";
import { clsx } from "clsx";
import { type ComponentType, forwardRef, type HTMLAttributes } from "react";
import { MailLinkComponent } from "./MailLinkComponent";
import type { ValueComponentProps } from "./types";

const withBaseName = makePrefixer("saltContactMetadataItem");

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export interface ContactMetadataItemProps
  extends HTMLAttributes<HTMLDivElement> {
  label?: string;
  value: string;
  icon?: ComponentType<IconProps>;
  ValueComponent?: ComponentType<ValueComponentProps>;
}

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactMetadataItem = forwardRef<
  HTMLDivElement,
  ContactMetadataItemProps
>(function ContactMetadataItem(props, ref) {
  const {
    label,
    value,
    icon: Icon,
    ValueComponent,
    className,
    ...restProps
  } = props;
  return (
    <div {...restProps} ref={ref} className={clsx(withBaseName(), className)}>
      {!Icon ? (
        <Text maxRows={1} className={withBaseName("label")} variant="secondary">
          {label}
        </Text>
      ) : null}
      {Icon ? <Icon className={withBaseName("icon")} /> : null}

      {ValueComponent ? (
        <ValueComponent value={value} />
      ) : (
        <MailLinkComponent value={value} />
      )}
    </div>
  );
});
