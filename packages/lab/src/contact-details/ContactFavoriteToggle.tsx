import { type TooltipProps, useControlled, useId } from "@salt-ds/core";
import { forwardRef } from "react";
import {
  FavoriteToggleWithTooltip,
  type FavoriteToggleWithTooltipProps,
} from "./internal";

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export interface ContactFavoriteToggleProps
  extends Omit<
    FavoriteToggleWithTooltipProps,
    | "aria-label"
    | "isFocusVisible"
    | "isFocused"
    | "isHighlighted"
    | "isSelected"
    | "onChange"
    | "tooltipTitle"
  > {
  isFavorite?: boolean;
  defaultIsFavorite?: boolean;
  onChange?: (isFavorite: boolean) => void;
  tooltipProps?: TooltipProps;
}

/**
 * @deprecated Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactFavoriteToggle = forwardRef<
  HTMLSpanElement,
  ContactFavoriteToggleProps
>(function ContactFavoriteToggle(props, ref) {
  const {
    id: idProp,
    isFavorite: isFavoriteProp,
    defaultIsFavorite = false,
    onChange: onChangeProp,
    tooltipProps,
    ...restProps
  } = props;

  const id = useId(idProp);

  const [isFavorite, setIsFavorite] = useControlled({
    controlled: isFavoriteProp,
    default: defaultIsFavorite,
    name: "ContactDetails",
    state: "isFavorite",
  });

  const onChange = (isSelected: boolean) => {
    setIsFavorite(isSelected);
    if (onChangeProp) {
      onChangeProp(isSelected);
    }
  };

  const tooltipTitle = `${isFavorite ? "Remove" : "Mark"} as favorite`;

  return (
    <FavoriteToggleWithTooltip
      {...restProps}
      id={id}
      ref={ref}
      tooltipProps={tooltipProps}
      aria-label="Favorite"
      isSelected={isFavorite}
      onChange={onChange}
      tooltipTitle={tooltipTitle}
    />
  );
});
