import { makePrefixer, Text, useId } from "@salt-ds/core";
import { clsx } from "clsx";
import { forwardRef, type HTMLAttributes, useEffect } from "react";
import { useContactDetailsContext } from "./internal";

const withBaseName = makePrefixer("saltContactPrimaryInfo");

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export interface ContactPrimaryInfoProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "color" | "role"> {
  text: string;
}

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactPrimaryInfo = forwardRef<
  HTMLDivElement,
  ContactPrimaryInfoProps
>(function ContactPrimaryInfo(props, ref) {
  const {
    id: idProp,
    text,
    className,
    "aria-level": ariaLevel = 2,
    "aria-labelledby": ariaLabelledBy,
    ...restProps
  } = props;
  const { setPrimary, setPrimaryId, secondaryId, tertiaryId, variant } =
    useContactDetailsContext();
  const id = useId(idProp);

  useEffect(() => {
    setPrimary(text || "");
    setPrimaryId(id);
    return () => {
      setPrimary(undefined);
      setPrimaryId(undefined);
    };
  }, [setPrimary, id, text, setPrimaryId]);

  return (
    <Text
      {...restProps}
      maxRows={1}
      id={id}
      ref={ref}
      styleAs={variant === "default" ? "h2" : "h4"}
      className={clsx(withBaseName(), className)}
      role="heading"
      aria-labelledby={clsx(id, secondaryId, tertiaryId, ariaLabelledBy)}
      aria-level={ariaLevel}
      data-testid="primary"
    >
      {text}
    </Text>
  );
});
