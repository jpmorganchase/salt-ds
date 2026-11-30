// Lab's root index exports these in place of the originals, so using them
// logs a deprecation warning in development. Lab's own components import the
// originals, so they don't warn when they use each other.
//
// Every call, including each message() call, is marked pure so bundlers can
// drop the exports a consumer doesn't use. Without it, importing any one of
// these pulls in all of them.

import { AppHeader as _AppHeader } from "./app-header";
import {
  ButtonBar as _ButtonBar,
  OrderedButton as _OrderedButton,
} from "./button-bar";
import { CascadingMenu as _CascadingMenu } from "./cascading-menu";
import {
  ColorChooser as _ColorChooser,
  ColorPicker as _ColorPicker,
  Swatch as _Swatch,
  SwatchesPicker as _SwatchesPicker,
} from "./color-chooser";
import { ComboBox as _ComboBox } from "./combo-box";
import { ComboBoxDeprecated as _ComboBoxDeprecated } from "./combo-box-deprecated";
import {
  ContactAction as _ContactAction,
  ContactActions as _ContactActions,
  ContactAvatar as _ContactAvatar,
  ContactDetails as _ContactDetails,
  ContactFavoriteToggle as _ContactFavoriteToggle,
  ContactMetadata as _ContactMetadata,
  ContactMetadataItem as _ContactMetadataItem,
  ContactPrimaryInfo as _ContactPrimaryInfo,
  ContactSecondaryInfo as _ContactSecondaryInfo,
  ContactTertiaryInfo as _ContactTertiaryInfo,
  MailLinkComponent as _MailLinkComponent,
} from "./contact-details";
import { ContentStatus as _ContentStatus } from "./content-status";
import { DeckItem as _DeckItem } from "./deck-item";
import { DeckLayout as _DeckLayout } from "./deck-layout";
import {
  Dropdown as _Dropdown,
  DropdownBase as _DropdownBase,
  DropdownButton as _DropdownButton,
  useDropdownBase as _useDropdownBase,
} from "./dropdown";
import { EditableLabel as _EditableLabel } from "./editable-label";
import { useFormFieldLegacyProps as _useFormFieldLegacyProps } from "./form-field-context-legacy";
import {
  FormFieldLegacy as _FormField,
  FormLabel as _FormLabel,
} from "./form-field-legacy";
import { FormGroup as _FormGroup } from "./form-group";
import { FormattedInput as _FormattedInput } from "./formatted-input";
import {
  InputLegacy as _Input,
  StaticInputAdornment as _StaticInputAdornment,
} from "./input-legacy";
import { LayerLayout as _LayerLayout } from "./layer-layout";
import {
  Highlighter as _Highlighter,
  List as _List,
  ListItem as _ListItem,
  ListItemProxy as _ListItemProxy,
  useList as _useList,
  VirtualizedList as _VirtualizedList,
} from "./list";
import {
  ListItemBase as _ListItemBaseDeprecated,
  useListItem as _useListItemDeprecated,
} from "./list-deprecated";
import {
  ListItemNext as _ListItemNext,
  ListNext as _ListNext,
} from "./list-next";
import {
  Logo as _Logo,
  LogoImage as _LogoImage,
  LogoSeparator as _LogoSeparator,
} from "./logo";
import { MenuButton as _MenuButton } from "./menu-button";
import {
  Metric as _Metric,
  MetricContent as _MetricContent,
  MetricHeader as _MetricHeader,
} from "./metric";
import { Portal as _Portal } from "./portal";
import {
  QueryInput as _QueryInput,
  useQueryInput as _useQueryInput,
} from "./query-input";
import {
  DropdownPlaceholder as _DropdownPlaceholder,
  useDynamicCollapse as _useDynamicCollapse,
  useInstantCollapse as _useInstantCollapse,
  useOverflow as _useOverflow,
  useOverflowCollectionItems as _useOverflowCollectionItems,
  useOverflowLayout as _useOverflowLayout,
  useReclaimSpace as _useReclaimSpace,
  useResizeObserver as _useResizeObserver,
  useWidth as _useWidth,
} from "./responsive";
import { SearchInput as _SearchInput } from "./search-input";
import {
  TabActivationIndicator as _TabActivationIndicator,
  Tabs as _Tabs,
  Tabstrip as _Tabstrip,
} from "./tabs";
import {
  TokenizedInput as _TokenizedInput,
  TokenizedInputBase as _TokenizedInputBase,
  useTokenizedInput as _useTokenizedInput,
} from "./tokenized-input";
import { Toolbar as _Toolbar } from "./toolbar";
import {
  useClickOutside as _useClickOutside,
  useEventCallback as _useEventCallback,
  useIsViewportLargerThanBreakpoint as _useIsViewportLargerThanBreakpoint,
  useLayoutEffectOnce as _useLayoutEffectOnce,
  useLayoutEffectSkipFirst as _useLayoutEffectSkipFirst,
  useOverflowDetection as _useOverflowDetection,
  useSlideSelection as _useSlideSelection,
} from "./utils";
import {
  deprecatedComponent,
  deprecatedFunction,
} from "./utils/deprecatedExport";
import {
  ElectronWindow as _ElectronWindow,
  useWindow as _useWindow,
  Window as _Window,
} from "./window";

const message = (name: string, guidance = "") =>
  `${name} from @salt-ds/lab is deprecated and will be removed in a future release.${guidance ? ` ${guidance}` : ""}`;

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [app header pattern](https://www.saltdesignsystem.com/salt/patterns/app-header) instead.
 */
export const AppHeader = /* @__PURE__ */ deprecatedComponent(
  _AppHeader,
  "AppHeader",
  "@salt-ds/lab/AppHeader",
  /* @__PURE__ */ message(
    "AppHeader",
    "Follow the app header pattern instead: https://www.saltdesignsystem.com/salt/patterns/app-header",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [button bar pattern](https://www.saltdesignsystem.com/salt/patterns/button-bar) instead.
 */
export const ButtonBar = /* @__PURE__ */ deprecatedComponent(
  _ButtonBar,
  "ButtonBar",
  "@salt-ds/lab/ButtonBar",
  /* @__PURE__ */ message(
    "ButtonBar",
    "Follow the button bar pattern instead: https://www.saltdesignsystem.com/salt/patterns/button-bar",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Menu` from `@salt-ds/core` instead.
 */
export const CascadingMenu = /* @__PURE__ */ deprecatedComponent(
  _CascadingMenu,
  "CascadingMenu",
  "@salt-ds/lab/CascadingMenu",
  /* @__PURE__ */ message(
    "CascadingMenu",
    "Use Menu from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const ColorChooser = /* @__PURE__ */ deprecatedComponent(
  _ColorChooser,
  "ColorChooser",
  "@salt-ds/lab/ColorChooser",
  /* @__PURE__ */ message("ColorChooser"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const ColorPicker = /* @__PURE__ */ deprecatedComponent(
  _ColorPicker,
  "ColorPicker",
  "@salt-ds/lab/ColorPicker",
  /* @__PURE__ */ message("ColorPicker"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ComboBox` from `@salt-ds/core` instead.
 */
export const ComboBox = /* @__PURE__ */ deprecatedComponent(
  _ComboBox,
  "ComboBox",
  "@salt-ds/lab/ComboBox",
  /* @__PURE__ */ message(
    "ComboBox",
    "Use ComboBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ComboBox` from `@salt-ds/core` instead.
 */
export const ComboBoxDeprecated = /* @__PURE__ */ deprecatedComponent(
  _ComboBoxDeprecated,
  "ComboBoxDeprecated",
  "@salt-ds/lab/ComboBoxDeprecated",
  /* @__PURE__ */ message(
    "ComboBoxDeprecated",
    "Use ComboBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactAction = /* @__PURE__ */ deprecatedComponent(
  _ContactAction,
  "ContactAction",
  "@salt-ds/lab/ContactAction",
  /* @__PURE__ */ message(
    "ContactAction",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactActions = /* @__PURE__ */ deprecatedComponent(
  _ContactActions,
  "ContactActions",
  "@salt-ds/lab/ContactActions",
  /* @__PURE__ */ message(
    "ContactActions",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactAvatar = /* @__PURE__ */ deprecatedComponent(
  _ContactAvatar,
  "ContactAvatar",
  "@salt-ds/lab/ContactAvatar",
  /* @__PURE__ */ message(
    "ContactAvatar",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactDetails = /* @__PURE__ */ deprecatedComponent(
  _ContactDetails,
  "ContactDetails",
  "@salt-ds/lab/ContactDetails",
  /* @__PURE__ */ message(
    "ContactDetails",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactFavoriteToggle = /* @__PURE__ */ deprecatedComponent(
  _ContactFavoriteToggle,
  "ContactFavoriteToggle",
  "@salt-ds/lab/ContactFavoriteToggle",
  /* @__PURE__ */ message(
    "ContactFavoriteToggle",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactMetadata = /* @__PURE__ */ deprecatedComponent(
  _ContactMetadata,
  "ContactMetadata",
  "@salt-ds/lab/ContactMetadata",
  /* @__PURE__ */ message(
    "ContactMetadata",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactMetadataItem = /* @__PURE__ */ deprecatedComponent(
  _ContactMetadataItem,
  "ContactMetadataItem",
  "@salt-ds/lab/ContactMetadataItem",
  /* @__PURE__ */ message(
    "ContactMetadataItem",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactPrimaryInfo = /* @__PURE__ */ deprecatedComponent(
  _ContactPrimaryInfo,
  "ContactPrimaryInfo",
  "@salt-ds/lab/ContactPrimaryInfo",
  /* @__PURE__ */ message(
    "ContactPrimaryInfo",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactSecondaryInfo = /* @__PURE__ */ deprecatedComponent(
  _ContactSecondaryInfo,
  "ContactSecondaryInfo",
  "@salt-ds/lab/ContactSecondaryInfo",
  /* @__PURE__ */ message(
    "ContactSecondaryInfo",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const ContactTertiaryInfo = /* @__PURE__ */ deprecatedComponent(
  _ContactTertiaryInfo,
  "ContactTertiaryInfo",
  "@salt-ds/lab/ContactTertiaryInfo",
  /* @__PURE__ */ message(
    "ContactTertiaryInfo",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [content status pattern](https://www.saltdesignsystem.com/salt/patterns/content-status) instead.
 */
export const ContentStatus = /* @__PURE__ */ deprecatedComponent(
  _ContentStatus,
  "ContentStatus",
  "@salt-ds/lab/ContentStatus",
  /* @__PURE__ */ message(
    "ContentStatus",
    "Follow the content status pattern instead: https://www.saltdesignsystem.com/salt/patterns/content-status",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Consider `Carousel` from `@salt-ds/embla-carousel` instead.
 */
export const DeckItem = /* @__PURE__ */ deprecatedComponent(
  _DeckItem,
  "DeckItem",
  "@salt-ds/lab/DeckItem",
  /* @__PURE__ */ message(
    "DeckItem",
    "Consider Carousel from @salt-ds/embla-carousel instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Consider `Carousel` from `@salt-ds/embla-carousel` instead.
 */
export const DeckLayout = /* @__PURE__ */ deprecatedComponent(
  _DeckLayout,
  "DeckLayout",
  "@salt-ds/lab/DeckLayout",
  /* @__PURE__ */ message(
    "DeckLayout",
    "Consider Carousel from @salt-ds/embla-carousel instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Dropdown` from `@salt-ds/core` instead.
 */
export const Dropdown = /* @__PURE__ */ deprecatedComponent(
  _Dropdown,
  "Dropdown",
  "@salt-ds/lab/Dropdown",
  /* @__PURE__ */ message(
    "Dropdown",
    "Use Dropdown from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Dropdown` from `@salt-ds/core` instead.
 */
export const DropdownBase = /* @__PURE__ */ deprecatedComponent(
  _DropdownBase,
  "DropdownBase",
  "@salt-ds/lab/DropdownBase",
  /* @__PURE__ */ message(
    "DropdownBase",
    "Use Dropdown from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Dropdown` from `@salt-ds/core` instead.
 */
export const DropdownButton = /* @__PURE__ */ deprecatedComponent(
  _DropdownButton,
  "DropdownButton",
  "@salt-ds/lab/DropdownButton",
  /* @__PURE__ */ message(
    "DropdownButton",
    "Use Dropdown from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const DropdownPlaceholder = /* @__PURE__ */ deprecatedComponent(
  _DropdownPlaceholder,
  "DropdownPlaceholder",
  "@salt-ds/lab/DropdownPlaceholder",
  /* @__PURE__ */ message("DropdownPlaceholder"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const EditableLabel = /* @__PURE__ */ deprecatedComponent(
  _EditableLabel,
  "EditableLabel",
  "@salt-ds/lab/EditableLabel",
  /* @__PURE__ */ message("EditableLabel"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const ElectronWindow = /* @__PURE__ */ deprecatedComponent(
  _ElectronWindow,
  "ElectronWindow",
  "@salt-ds/lab/ElectronWindow",
  /* @__PURE__ */ message("ElectronWindow"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [formatted input pattern](https://www.saltdesignsystem.com/salt/patterns/formatted-input) instead.
 */
export const FormattedInput = /* @__PURE__ */ deprecatedComponent(
  _FormattedInput,
  "FormattedInput",
  "@salt-ds/lab/FormattedInput",
  /* @__PURE__ */ message(
    "FormattedInput",
    "Follow the formatted input pattern instead: https://www.saltdesignsystem.com/salt/patterns/formatted-input",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `FormField` from `@salt-ds/core` instead.
 */
export const FormField = /* @__PURE__ */ deprecatedComponent(
  _FormField,
  "FormField",
  "@salt-ds/lab/FormField",
  /* @__PURE__ */ message(
    "FormField",
    "Use FormField from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `StackLayout` from `@salt-ds/core` instead.
 */
export const FormGroup = /* @__PURE__ */ deprecatedComponent(
  _FormGroup,
  "FormGroup",
  "@salt-ds/lab/FormGroup",
  /* @__PURE__ */ message(
    "FormGroup",
    "Use StackLayout from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `FormFieldLabel` from `@salt-ds/core` instead.
 */
export const FormLabel = /* @__PURE__ */ deprecatedComponent(
  _FormLabel,
  "FormLabel",
  "@salt-ds/lab/FormLabel",
  /* @__PURE__ */ message(
    "FormLabel",
    "Use FormFieldLabel from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const Highlighter = /* @__PURE__ */ deprecatedComponent(
  _Highlighter,
  "Highlighter",
  "@salt-ds/lab/Highlighter",
  /* @__PURE__ */ message(
    "Highlighter",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Input` from `@salt-ds/core` instead.
 */
export const Input = /* @__PURE__ */ deprecatedComponent(
  _Input,
  "Input",
  "@salt-ds/lab/Input",
  /* @__PURE__ */ message("Input", "Use Input from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Dialog`, `Drawer` or `Overlay` from `@salt-ds/core` instead.
 */
export const LayerLayout = /* @__PURE__ */ deprecatedComponent(
  _LayerLayout,
  "LayerLayout",
  "@salt-ds/lab/LayerLayout",
  /* @__PURE__ */ message(
    "LayerLayout",
    "Use Dialog, Drawer or Overlay from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const List = /* @__PURE__ */ deprecatedComponent(
  _List,
  "List",
  "@salt-ds/lab/List",
  /* @__PURE__ */ message("List", "Use ListBox from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListItem = /* @__PURE__ */ deprecatedComponent(
  _ListItem,
  "ListItem",
  "@salt-ds/lab/ListItem",
  /* @__PURE__ */ message(
    "ListItem",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListItemBaseDeprecated = /* @__PURE__ */ deprecatedComponent(
  _ListItemBaseDeprecated,
  "ListItemBaseDeprecated",
  "@salt-ds/lab/ListItemBaseDeprecated",
  /* @__PURE__ */ message(
    "ListItemBaseDeprecated",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListItemNext = /* @__PURE__ */ deprecatedComponent(
  _ListItemNext,
  "ListItemNext",
  "@salt-ds/lab/ListItemNext",
  /* @__PURE__ */ message(
    "ListItemNext",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListItemProxy = /* @__PURE__ */ deprecatedComponent(
  _ListItemProxy,
  "ListItemProxy",
  "@salt-ds/lab/ListItemProxy",
  /* @__PURE__ */ message(
    "ListItemProxy",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const ListNext = /* @__PURE__ */ deprecatedComponent(
  _ListNext,
  "ListNext",
  "@salt-ds/lab/ListNext",
  /* @__PURE__ */ message(
    "ListNext",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const Logo = /* @__PURE__ */ deprecatedComponent(
  _Logo,
  "Logo",
  "@salt-ds/lab/Logo",
  /* @__PURE__ */ message("Logo"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const LogoImage = /* @__PURE__ */ deprecatedComponent(
  _LogoImage,
  "LogoImage",
  "@salt-ds/lab/LogoImage",
  /* @__PURE__ */ message("LogoImage"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const LogoSeparator = /* @__PURE__ */ deprecatedComponent(
  _LogoSeparator,
  "LogoSeparator",
  "@salt-ds/lab/LogoSeparator",
  /* @__PURE__ */ message("LogoSeparator"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [contact details pattern](https://www.saltdesignsystem.com/salt/patterns/contact-details) instead.
 */
export const MailLinkComponent = /* @__PURE__ */ deprecatedComponent(
  _MailLinkComponent,
  "MailLinkComponent",
  "@salt-ds/lab/MailLinkComponent",
  /* @__PURE__ */ message(
    "MailLinkComponent",
    "Follow the contact details pattern instead: https://www.saltdesignsystem.com/salt/patterns/contact-details",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [menu button pattern](https://www.saltdesignsystem.com/salt/patterns/menu-button) instead.
 */
export const MenuButton = /* @__PURE__ */ deprecatedComponent(
  _MenuButton,
  "MenuButton",
  "@salt-ds/lab/MenuButton",
  /* @__PURE__ */ message(
    "MenuButton",
    "Follow the menu button pattern instead: https://www.saltdesignsystem.com/salt/patterns/menu-button",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [metric pattern](https://www.saltdesignsystem.com/salt/patterns/metric) instead.
 */
export const Metric = /* @__PURE__ */ deprecatedComponent(
  _Metric,
  "Metric",
  "@salt-ds/lab/Metric",
  /* @__PURE__ */ message(
    "Metric",
    "Follow the metric pattern instead: https://www.saltdesignsystem.com/salt/patterns/metric",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [metric pattern](https://www.saltdesignsystem.com/salt/patterns/metric) instead.
 */
export const MetricContent = /* @__PURE__ */ deprecatedComponent(
  _MetricContent,
  "MetricContent",
  "@salt-ds/lab/MetricContent",
  /* @__PURE__ */ message(
    "MetricContent",
    "Follow the metric pattern instead: https://www.saltdesignsystem.com/salt/patterns/metric",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [metric pattern](https://www.saltdesignsystem.com/salt/patterns/metric) instead.
 */
export const MetricHeader = /* @__PURE__ */ deprecatedComponent(
  _MetricHeader,
  "MetricHeader",
  "@salt-ds/lab/MetricHeader",
  /* @__PURE__ */ message(
    "MetricHeader",
    "Follow the metric pattern instead: https://www.saltdesignsystem.com/salt/patterns/metric",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [button bar pattern](https://www.saltdesignsystem.com/salt/patterns/button-bar) instead.
 */
export const OrderedButton = /* @__PURE__ */ deprecatedComponent(
  _OrderedButton,
  "OrderedButton",
  "@salt-ds/lab/OrderedButton",
  /* @__PURE__ */ message(
    "OrderedButton",
    "Follow the button bar pattern instead: https://www.saltdesignsystem.com/salt/patterns/button-bar",
  ),
);

/**
 * Portals provide a first-class way to render children into a DOM node
 * that exists outside the DOM hierarchy of the parent component.
 *
 * @deprecated since 1.0.0-alpha.110. Use `createPortal` from `react-dom` instead.
 */
export const Portal = /* @__PURE__ */ deprecatedComponent(
  _Portal,
  "Portal",
  "@salt-ds/lab/Portal",
  /* @__PURE__ */ message("Portal", "Use createPortal from react-dom instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search) instead.
 */
export const QueryInput = /* @__PURE__ */ deprecatedComponent(
  _QueryInput,
  "QueryInput",
  "@salt-ds/lab/QueryInput",
  /* @__PURE__ */ message(
    "QueryInput",
    "Follow the search pattern instead: https://www.saltdesignsystem.com/salt/patterns/search",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search) instead.
 */
export const SearchInput = /* @__PURE__ */ deprecatedComponent(
  _SearchInput,
  "SearchInput",
  "@salt-ds/lab/SearchInput",
  /* @__PURE__ */ message(
    "SearchInput",
    "Follow the search pattern instead: https://www.saltdesignsystem.com/salt/patterns/search",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use the `startAdornment` and `endAdornment` props of `Input` from `@salt-ds/core` instead.
 */
export const StaticInputAdornment = /* @__PURE__ */ deprecatedComponent(
  _StaticInputAdornment,
  "StaticInputAdornment",
  "@salt-ds/lab/StaticInputAdornment",
  /* @__PURE__ */ message(
    "StaticInputAdornment",
    "Use the startAdornment and endAdornment props of Input from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const Swatch = /* @__PURE__ */ deprecatedComponent(
  _Swatch,
  "Swatch",
  "@salt-ds/lab/Swatch",
  /* @__PURE__ */ message("Swatch"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const SwatchesPicker = /* @__PURE__ */ deprecatedComponent(
  _SwatchesPicker,
  "SwatchesPicker",
  "@salt-ds/lab/SwatchesPicker",
  /* @__PURE__ */ message("SwatchesPicker"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Tabs` from `@salt-ds/core` instead.
 */
export const TabActivationIndicator = /* @__PURE__ */ deprecatedComponent(
  _TabActivationIndicator,
  "TabActivationIndicator",
  "@salt-ds/lab/TabActivationIndicator",
  /* @__PURE__ */ message(
    "TabActivationIndicator",
    "Use Tabs from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Tabs` from `@salt-ds/core` instead.
 */
export const Tabs = /* @__PURE__ */ deprecatedComponent(
  _Tabs,
  "Tabs",
  "@salt-ds/lab/Tabs",
  /* @__PURE__ */ message("Tabs", "Use Tabs from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Tabs` from `@salt-ds/core` instead.
 */
export const Tabstrip = /* @__PURE__ */ deprecatedComponent(
  _Tabstrip,
  "Tabstrip",
  "@salt-ds/lab/Tabstrip",
  /* @__PURE__ */ message("Tabstrip", "Use Tabs from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Consider `ComboBox` from `@salt-ds/core` with `multiselect` first. If users need to enter their own values, use `TokenizedInputNext`.
 */
export const TokenizedInput = /* @__PURE__ */ deprecatedComponent(
  _TokenizedInput,
  "TokenizedInput",
  "@salt-ds/lab/TokenizedInput",
  /* @__PURE__ */ message(
    "TokenizedInput",
    "Consider ComboBox from @salt-ds/core with multiselect first. If users need to enter their own values, use TokenizedInputNext.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. Consider `ComboBox` from `@salt-ds/core` with `multiselect` first. If users need to enter their own values, use `TokenizedInputNext`.
 */
export const TokenizedInputBase = /* @__PURE__ */ deprecatedComponent(
  _TokenizedInputBase,
  "TokenizedInputBase",
  "@salt-ds/lab/TokenizedInputBase",
  /* @__PURE__ */ message(
    "TokenizedInputBase",
    "Consider ComboBox from @salt-ds/core with multiselect first. If users need to enter their own values, use TokenizedInputNext.",
  ),
);

/**
 * The core Toolbar implementation, without the external wrapper provided by Toolbar.js
 *
 * @deprecated since 1.0.0-alpha.110. Use `Toolbar` from `@salt-ds/core` instead.
 */
export const Toolbar = /* @__PURE__ */ deprecatedComponent(
  _Toolbar,
  "Toolbar",
  "@salt-ds/lab/Toolbar",
  /* @__PURE__ */ message("Toolbar", "Use Toolbar from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useClickOutside = /* @__PURE__ */ deprecatedFunction(
  _useClickOutside,
  "@salt-ds/lab/useClickOutside",
  /* @__PURE__ */ message("useClickOutside"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `Dropdown` from `@salt-ds/core` instead.
 */
export const useDropdownBase = /* @__PURE__ */ deprecatedFunction(
  _useDropdownBase,
  "@salt-ds/lab/useDropdownBase",
  /* @__PURE__ */ message(
    "useDropdownBase",
    "Use Dropdown from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useDynamicCollapse = /* @__PURE__ */ deprecatedFunction(
  _useDynamicCollapse,
  "@salt-ds/lab/useDynamicCollapse",
  /* @__PURE__ */ message("useDynamicCollapse"),
);

/**
 * https://github.com/facebook/react/issues/14099#issuecomment-440013892
 *
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useEventCallback = /* @__PURE__ */ deprecatedFunction(
  _useEventCallback,
  "@salt-ds/lab/useEventCallback",
  /* @__PURE__ */ message("useEventCallback"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `useFormFieldProps` from `@salt-ds/core` instead.
 */
export const useFormFieldLegacyProps = /* @__PURE__ */ deprecatedFunction(
  _useFormFieldLegacyProps,
  "@salt-ds/lab/useFormFieldLegacyProps",
  /* @__PURE__ */ message(
    "useFormFieldLegacyProps",
    "Use useFormFieldProps from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useInstantCollapse = /* @__PURE__ */ deprecatedFunction(
  _useInstantCollapse,
  "@salt-ds/lab/useInstantCollapse",
  /* @__PURE__ */ message("useInstantCollapse"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useIsViewportLargerThanBreakpoint =
  /* @__PURE__ */ deprecatedFunction(
    _useIsViewportLargerThanBreakpoint,
    "@salt-ds/lab/useIsViewportLargerThanBreakpoint",
    /* @__PURE__ */ message("useIsViewportLargerThanBreakpoint"),
  );

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useLayoutEffectOnce = /* @__PURE__ */ deprecatedFunction(
  _useLayoutEffectOnce,
  "@salt-ds/lab/useLayoutEffectOnce",
  /* @__PURE__ */ message("useLayoutEffectOnce"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useLayoutEffectSkipFirst = /* @__PURE__ */ deprecatedFunction(
  _useLayoutEffectSkipFirst,
  "@salt-ds/lab/useLayoutEffectSkipFirst",
  /* @__PURE__ */ message("useLayoutEffectSkipFirst"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const useList = /* @__PURE__ */ deprecatedFunction(
  _useList,
  "@salt-ds/lab/useList",
  /* @__PURE__ */ message("useList", "Use ListBox from @salt-ds/core instead."),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const useListItemDeprecated = /* @__PURE__ */ deprecatedFunction(
  _useListItemDeprecated,
  "@salt-ds/lab/useListItemDeprecated",
  /* @__PURE__ */ message(
    "useListItemDeprecated",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useOverflow = /* @__PURE__ */ deprecatedFunction(
  _useOverflow,
  "@salt-ds/lab/useOverflow",
  /* @__PURE__ */ message("useOverflow"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useOverflowCollectionItems = /* @__PURE__ */ deprecatedFunction(
  _useOverflowCollectionItems,
  "@salt-ds/lab/useOverflowCollectionItems",
  /* @__PURE__ */ message("useOverflowCollectionItems"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useOverflowDetection = /* @__PURE__ */ deprecatedFunction(
  _useOverflowDetection,
  "@salt-ds/lab/useOverflowDetection",
  /* @__PURE__ */ message("useOverflowDetection"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useOverflowLayout = /* @__PURE__ */ deprecatedFunction(
  _useOverflowLayout,
  "@salt-ds/lab/useOverflowLayout",
  /* @__PURE__ */ message("useOverflowLayout"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Follow the [search pattern](https://www.saltdesignsystem.com/salt/patterns/search) instead.
 */
export const useQueryInput = /* @__PURE__ */ deprecatedFunction(
  _useQueryInput,
  "@salt-ds/lab/useQueryInput",
  /* @__PURE__ */ message(
    "useQueryInput",
    "Follow the search pattern instead: https://www.saltdesignsystem.com/salt/patterns/search",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useReclaimSpace = /* @__PURE__ */ deprecatedFunction(
  _useReclaimSpace,
  "@salt-ds/lab/useReclaimSpace",
  /* @__PURE__ */ message("useReclaimSpace"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `useResizeObserver` from `@salt-ds/core` instead.
 */
export const useResizeObserver = /* @__PURE__ */ deprecatedFunction(
  _useResizeObserver,
  "@salt-ds/lab/useResizeObserver",
  /* @__PURE__ */ message(
    "useResizeObserver",
    "Use useResizeObserver from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useSlideSelection = /* @__PURE__ */ deprecatedFunction(
  _useSlideSelection,
  "@salt-ds/lab/useSlideSelection",
  /* @__PURE__ */ message("useSlideSelection"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Consider `ComboBox` from `@salt-ds/core` with `multiselect` first. If users need to enter their own values, use `TokenizedInputNext`.
 */
export const useTokenizedInput = /* @__PURE__ */ deprecatedFunction(
  _useTokenizedInput,
  "@salt-ds/lab/useTokenizedInput",
  /* @__PURE__ */ message(
    "useTokenizedInput",
    "Consider ComboBox from @salt-ds/core with multiselect first. If users need to enter their own values, use TokenizedInputNext.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useWidth = /* @__PURE__ */ deprecatedFunction(
  _useWidth,
  "@salt-ds/lab/useWidth",
  /* @__PURE__ */ message("useWidth"),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const useWindow = /* @__PURE__ */ deprecatedFunction(
  _useWindow,
  "@salt-ds/lab/useWindow",
  /* @__PURE__ */ message("useWindow"),
);

/**
 * @deprecated since 1.0.0-alpha.110. Use `ListBox` from `@salt-ds/core` instead.
 */
export const VirtualizedList = /* @__PURE__ */ deprecatedComponent(
  _VirtualizedList,
  "VirtualizedList",
  "@salt-ds/lab/VirtualizedList",
  /* @__PURE__ */ message(
    "VirtualizedList",
    "Use ListBox from @salt-ds/core instead.",
  ),
);

/**
 * @deprecated since 1.0.0-alpha.110. It will be removed in a future release, with no replacement.
 */
export const Window = /* @__PURE__ */ deprecatedComponent(
  _Window,
  "Window",
  "@salt-ds/lab/Window",
  /* @__PURE__ */ message("Window"),
);
