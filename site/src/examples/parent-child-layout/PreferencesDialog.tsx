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
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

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

type Pane = "parent" | "child";

export function usePreferencesLayout() {
  const [view, setView] = useState<Pane>("parent");
  const [collapsed, setCollapsed] = useState(false);
  const selectedRef = useRef<HTMLElement | null>(null);
  const setSelectedRef = useCallback((element: HTMLElement | null) => {
    selectedRef.current = element;
  }, []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const [focusTarget, setFocusTarget] =
    useState<RefObject<HTMLElement | null>>();

  const onCollapseChange = useCallback((next: boolean) => {
    if (!next && backRef.current?.matches(":focus")) {
      selectedRef.current?.focus();
    }
    setCollapsed(next);
  }, []);

  const show = (
    pane: Pane,
    target: RefObject<HTMLElement | null> = pane === "parent"
      ? selectedRef
      : headingRef,
  ) => {
    setView(pane);
    setFocusTarget(target);
  };

  // Move focus after the requested view mounts.
  useEffect(() => {
    if (focusTarget) {
      focusTarget.current?.focus();
      setFocusTarget(undefined);
    }
  }, [focusTarget]);

  return {
    view,
    setView,
    collapsed,
    setSelectedRef,
    headingRef,
    backRef,
    onCollapseChange,
    show,
  };
}

export const PreferencesDialog = () => {
  // Apply changes immediately. Keep preferences above the sections so they
  // survive navigation, layout changes and reopening the dialog.
  const [preferences, setPreferences] = useState(initialPreferences);
  const update = (changes: Partial<Preferences>) => {
    setPreferences((current) => ({ ...current, ...changes }));
  };

  const [active, setActive] = useState(sections[0]);
  const [open, setOpen] = useState(false);
  const layout = usePreferencesLayout();
  const { collapsed } = layout;

  const parent = (
    <VerticalNavigation
      onFocus={() => layout.setView("parent")}
      aria-label="Preferences sections"
      appearance="indicator"
      style={{ minWidth: "20ch" }}
    >
      {sections.map((item) => (
        <VerticalNavigationItem key={item.label} active={active === item}>
          <VerticalNavigationItemContent>
            <VerticalNavigationItemTrigger
              ref={item === active ? layout.setSelectedRef : undefined}
              render={<button type="button" />}
              onClick={() => {
                setActive(item);
                if (collapsed) layout.show("child");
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
    <StackLayout
      gap="var(--salt-spacing-200)"
      onFocus={() => layout.setView("child")}
    >
      <FlexLayout gap={1} align="center">
        {collapsed && (
          <Button
            ref={layout.backRef}
            onClick={() => layout.show("parent")}
            appearance="transparent"
            aria-label="Back"
          >
            <ChevronLeftIcon aria-hidden />
          </Button>
        )}
        <H3 ref={layout.headingRef} tabIndex={-1} style={{ margin: 0 }}>
          {active.label}
        </H3>
      </FlexLayout>
      <active.Settings preferences={preferences} update={update} />
    </StackLayout>
  );

  const handleOpen = () => {
    layout.setView("parent");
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
            visibleView={layout.view}
            parent={parent}
            child={child}
            onCollapseChange={layout.onCollapseChange}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
