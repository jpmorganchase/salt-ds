import {
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  Dropdown,
  FlexLayout,
  FormField,
  FormFieldLabel,
  H3,
  Input,
  Option,
  ParentChildLayout,
  RadioButton,
  RadioButtonGroup,
  StackLayout,
  VerticalNavigation,
  VerticalNavigationItem,
  VerticalNavigationItemContent,
  VerticalNavigationItemLabel,
  VerticalNavigationItemTrigger,
} from "@salt-ds/core";
import {
  ChevronLeftIcon,
  CloseIcon,
  ExportIcon,
  LaptopIcon,
  UserIcon,
} from "@salt-ds/icons";
import { type FocusEvent, useCallback, useRef, useState } from "react";

const initialPreferences = {
  language: ["English"],
  timeFormat: "24 hour",
  linkDestination: "New window",
  dateFormat: "MM/DD/YY",
  numberFormat: "1.000,00",
  fullName: "",
  companyId: "",
  email: "",
  securityType: ["Password"],
  fileType: ["PNG"],
  size: ["1x"],
  suffix: "",
  colorProfile: ["sRGB"],
};

type Preferences = typeof initialPreferences;
type SettingsProps = {
  preferences: Preferences;
  update: (changes: Partial<Preferences>) => void;
};

const languages = [
  "English",
  "French",
  "German",
  "Italian",
  "Spanish",
  "Turkish",
  "Ukrainian",
];

const displayOptions = [
  ["timeFormat", "Time format", ["12 hour", "24 hour"]],
  ["linkDestination", "Link destination", ["Same window", "New window"]],
  ["dateFormat", "Date format", ["DD/MM/YY", "MM/DD/YY"]],
  ["numberFormat", "Number format", ["1,000.00", "1.000,00"]],
] as const;

function DisplaySettings({ preferences, update }: SettingsProps) {
  return (
    <StackLayout gap={1}>
      <FormField labelPlacement="left">
        <FormFieldLabel>Language</FormFieldLabel>
        <Dropdown
          selected={preferences.language}
          onSelectionChange={(_, language) => update({ language })}
        >
          {languages.map((lang) => (
            <Option value={lang} key={lang} />
          ))}
        </Dropdown>
      </FormField>
      {displayOptions.map(([field, label, options]) => (
        <FormField key={field} labelPlacement="left">
          <FormFieldLabel>{label}</FormFieldLabel>
          <RadioButtonGroup
            direction="horizontal"
            value={preferences[field]}
            onChange={(event) => update({ [field]: event.target.value })}
          >
            {options.map((option) => (
              <RadioButton key={option} label={option} value={option} />
            ))}
          </RadioButtonGroup>
        </FormField>
      ))}
    </StackLayout>
  );
}

function AccountSettings({ preferences, update }: SettingsProps) {
  return (
    <StackLayout gap={1}>
      <FormField labelPlacement="left">
        <FormFieldLabel>Full name</FormFieldLabel>
        <Input
          value={preferences.fullName}
          onChange={(event) => update({ fullName: event.currentTarget.value })}
        />
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Company ID</FormFieldLabel>
        <Input
          value={preferences.companyId}
          onChange={(event) => update({ companyId: event.currentTarget.value })}
        />
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Email</FormFieldLabel>
        <Input
          value={preferences.email}
          inputProps={{ type: "email" }}
          onChange={(event) => update({ email: event.currentTarget.value })}
        />
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Security type</FormFieldLabel>
        <Dropdown
          selected={preferences.securityType}
          onSelectionChange={(_, securityType) => update({ securityType })}
        >
          <Option value="Password" />
          <Option value="Soft token" />
          <Option value="Biometric" />
        </Dropdown>
      </FormField>
    </StackLayout>
  );
}

function ExportSettings({ preferences, update }: SettingsProps) {
  return (
    <StackLayout gap={1}>
      <FormField labelPlacement="left">
        <FormFieldLabel>File type</FormFieldLabel>
        <Dropdown
          selected={preferences.fileType}
          onSelectionChange={(_, fileType) => update({ fileType })}
        >
          <Option value="JPG" />
          <Option value="PDF" />
          <Option value="PNG" />
          <Option value="SVG" />
        </Dropdown>
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Size</FormFieldLabel>
        <Dropdown
          selected={preferences.size}
          onSelectionChange={(_, size) => update({ size })}
        >
          <Option value="1x" />
          <Option value="2x" />
          <Option value="3x" />
        </Dropdown>
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Suffix</FormFieldLabel>
        <Input
          value={preferences.suffix}
          onChange={(event) => update({ suffix: event.currentTarget.value })}
        />
      </FormField>
      <FormField labelPlacement="left">
        <FormFieldLabel>Color profile</FormFieldLabel>
        <Dropdown
          selected={preferences.colorProfile}
          onSelectionChange={(_, colorProfile) => update({ colorProfile })}
        >
          <Option value="sRGB" />
          <Option value="Display P3" />
        </Dropdown>
      </FormField>
    </StackLayout>
  );
}

const sections = [
  {
    label: "Display",
    icon: <LaptopIcon aria-hidden />,
    Settings: DisplaySettings,
  },
  {
    label: "Account",
    icon: <UserIcon aria-hidden />,
    Settings: AccountSettings,
  },
  {
    label: "Export",
    icon: <ExportIcon aria-hidden />,
    Settings: ExportSettings,
  },
];

export const PreferencesDialog = () => {
  // Apply changes immediately. Keep preferences above the sections so they
  // survive navigation, layout changes and reopening the dialog.
  const [preferences, setPreferences] = useState(initialPreferences);
  const update = (changes: Partial<Preferences>) => {
    setPreferences((current) => ({ ...current, ...changes }));
  };

  const [visibleView, setVisibleView] = useState<"child" | "parent">("parent");
  const [active, setActive] = useState(sections[0]);
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const pendingFocus = useRef<"settings" | "category" | null>(null);
  const restoreFocus = useRef<(() => void) | null>(null);

  // The layout remounts its panes when it crosses the breakpoint.
  const rememberFocus = (event: FocusEvent<HTMLDivElement>) => {
    const { currentTarget: layout, target } = event;
    const inNavigation = target.closest("nav");
    if (!collapsed) setVisibleView(inNavigation ? "parent" : "child");
    const selector = inNavigation
      ? "nav button"
      : 'h3, input, [role="combobox"]';
    const controls = () =>
      Array.from(layout.querySelectorAll<HTMLElement>(selector));
    const index = controls().indexOf(target);
    restoreFocus.current = () => {
      const { activeElement, body } = layout.ownerDocument;
      if (!target.isConnected && activeElement === body) {
        (controls()[index] ?? layout.querySelector("h3"))?.focus();
      }
    };
  };
  const handleCollapse = useCallback((next: boolean) => {
    setCollapsed(next);
    restoreFocus.current?.();
  }, []);

  // Move focus once the destination of a navigation action has mounted.
  const focusSettings = useCallback((node: HTMLHeadingElement | null) => {
    if (node && pendingFocus.current === "settings") {
      node.focus();
      pendingFocus.current = null;
    }
  }, []);
  const focusCategory = useCallback((node: HTMLElement | null) => {
    if (node && pendingFocus.current === "category") {
      node.focus();
      pendingFocus.current = null;
    }
  }, []);

  const showParent = () => {
    pendingFocus.current = "category";
    setVisibleView("parent");
  };
  const showChild = () => {
    if (!collapsed) return;
    pendingFocus.current = "settings";
    setVisibleView("child");
  };

  const parent = (
    <VerticalNavigation
      aria-label="Preferences sections"
      appearance="indicator"
      style={{ minWidth: "20ch" }}
    >
      {sections.map((item) => (
        <VerticalNavigationItem key={item.label} active={active === item}>
          <VerticalNavigationItemContent>
            <VerticalNavigationItemTrigger
              ref={active === item ? focusCategory : undefined}
              render={<button type="button" />}
              onClick={() => {
                setActive(item);
                showChild();
              }}
            >
              {item.icon}
              <VerticalNavigationItemLabel>
                {item.label}
              </VerticalNavigationItemLabel>
            </VerticalNavigationItemTrigger>
          </VerticalNavigationItemContent>
        </VerticalNavigationItem>
      ))}
    </VerticalNavigation>
  );

  const child = (
    <StackLayout gap="var(--salt-spacing-200)">
      <FlexLayout gap={1} align="center">
        {collapsed && (
          <Button
            onClick={showParent}
            appearance="transparent"
            aria-label="Back"
          >
            <ChevronLeftIcon aria-hidden />
          </Button>
        )}
        <H3 ref={focusSettings} tabIndex={-1} style={{ margin: 0 }}>
          {active.label}
        </H3>
      </FlexLayout>
      <active.Settings preferences={preferences} update={update} />
    </StackLayout>
  );

  const handleOpen = () => {
    pendingFocus.current = null;
    restoreFocus.current = null;
    setVisibleView("parent");
    setOpen(true);
  };

  return (
    <>
      <Button onClick={handleOpen}>Open Preferences Dialog</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader
          header="Preferences"
          actions={
            <Button
              aria-label="Close dialog"
              appearance="transparent"
              onClick={() => setOpen(false)}
            >
              <CloseIcon aria-hidden />
            </Button>
          }
        />
        <DialogContent>
          <ParentChildLayout
            gap={3}
            visibleView={visibleView}
            parent={parent}
            child={child}
            onFocus={rememberFocus}
            onCollapseChange={handleCollapse}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
