import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  Dropdown,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  H3,
  Input,
  NumberInput,
  Option,
  ParentChildLayout,
  RadioButton,
  RadioButtonGroup,
  SplitLayout,
  StackLayout,
  Switch,
  Text,
  useId,
  useResponsiveProp,
  VerticalNavigation,
  VerticalNavigationItem,
  VerticalNavigationItemContent,
  VerticalNavigationItemLabel,
  VerticalNavigationItemTrigger,
} from "@salt-ds/core";
import type { Meta, StoryFn } from "@storybook/react-vite";
import {
  type FocusEvent,
  type RefCallback,
  useCallback,
  useRef,
  useState,
} from "react";

export default {
  title: "Patterns/Preferences Dialog",
} as Meta;

const sections = ["Account", "General", "Grid", "Export"];

const initialPreferences = {
  securityType: ["Password"],
  autoLaunch: true,
  orientation: "horizontal",
  rowSize: "medium",
  columnFilters: false,
  zebraStripes: true,
  statusBar: false,
  columnStyling: true,
  cellStyling: true,
  rowStyling: false,
  cellFlashing: "off",
  fileFormat: ["PNG"],
  publicationStyle: ["None"],
  widgetWidth: "360",
  dashboardSize: ["To scale"],
  includeTitle: ["Yes"],
};

type Preferences = typeof initialPreferences;

const gridSwitches = [
  ["columnFilters", "Column filters"],
  ["zebraStripes", "Zebra stripes"],
  ["statusBar", "Status bar"],
  ["columnStyling", "Column styling"],
  ["cellStyling", "Cell styling"],
  ["rowStyling", "Row styling"],
] as const;

function PreferencesNavigation({
  location,
  onChange,
  currentItemRef,
}: {
  location: string;
  onChange: (location: string) => void;
  currentItemRef: RefCallback<HTMLElement>;
}) {
  return (
    <VerticalNavigation
      aria-label="Preferences sections"
      appearance="indicator"
      style={{ minWidth: "20ch" }}
    >
      {sections.map((item) => (
        <VerticalNavigationItem key={item} active={location === item}>
          <VerticalNavigationItemContent>
            <VerticalNavigationItemTrigger
              ref={location === item ? currentItemRef : undefined}
              onClick={() => onChange(item)}
              render={<button type="button" />}
            >
              <VerticalNavigationItemLabel>{item}</VerticalNavigationItemLabel>
            </VerticalNavigationItemTrigger>
          </VerticalNavigationItemContent>
        </VerticalNavigationItem>
      ))}
    </VerticalNavigation>
  );
}

function PreferencesContent({
  currentSection,
  headingRef,
  widthRef,
  invalidWidth,
  draft,
  update,
}: {
  currentSection: string;
  headingRef: RefCallback<HTMLHeadingElement>;
  widthRef: RefCallback<HTMLInputElement>;
  invalidWidth: boolean;
  draft: Preferences;
  update: (changes: Partial<Preferences>) => void;
}) {
  let content;

  if (currentSection === "Account") {
    content = (
      <StackLayout gap="var(--salt-spacing-300)">
        <FormField>
          <FormFieldLabel>Name</FormFieldLabel>
          <Input defaultValue="User name" readOnly />
        </FormField>
        <FormField>
          <FormFieldLabel>Company</FormFieldLabel>
          <Input defaultValue="Company" readOnly />
        </FormField>
        <FormField>
          <FormFieldLabel>Email</FormFieldLabel>
          <Input defaultValue="user@example.com" readOnly />
          <FormFieldHelperText>
            This is managed by your company.
          </FormFieldHelperText>
        </FormField>
        <FormField>
          <FormFieldLabel>Security type</FormFieldLabel>
          <Dropdown
            selected={draft.securityType}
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

  if (currentSection === "General") {
    content = (
      <StackLayout gap="var(--salt-spacing-300)">
        <FormField>
          <FormFieldLabel>Auto-launch on startup</FormFieldLabel>
          <Switch
            checked={draft.autoLaunch}
            onChange={(event) => update({ autoLaunch: event.target.checked })}
          />
          <FormFieldHelperText>
            Launch automatically at user login or system startup.
          </FormFieldHelperText>
        </FormField>
        <FormField>
          <FormFieldLabel>Launcher orientation</FormFieldLabel>
          <RadioButtonGroup
            value={draft.orientation}
            onChange={(event) => update({ orientation: event.target.value })}
            direction="horizontal"
          >
            <RadioButton label="Horizontal" value="horizontal" />
            <RadioButton label="Vertical" value="vertical" />
          </RadioButtonGroup>
          <FormFieldHelperText>
            Set the default orientation of the launcher when the user starts.
          </FormFieldHelperText>
        </FormField>
      </StackLayout>
    );
  }

  if (currentSection === "Grid") {
    content = (
      <StackLayout gap={1}>
        <FormField labelPlacement="left">
          <FormFieldLabel>Grid row size</FormFieldLabel>
          <RadioButtonGroup
            value={draft.rowSize}
            onChange={(event) => update({ rowSize: event.target.value })}
            direction="horizontal"
          >
            <RadioButton label="Small" value="small" />
            <RadioButton label="Medium" value="medium" />
            <RadioButton label="Large" value="large" />
          </RadioButtonGroup>
        </FormField>
        {gridSwitches.map(([field, label]) => (
          <FormField key={field} labelPlacement="left">
            <FormFieldLabel>{label}</FormFieldLabel>
            <Switch
              checked={draft[field]}
              onChange={(event) => update({ [field]: event.target.checked })}
            />
          </FormField>
        ))}
        <FormField labelPlacement="left">
          <FormFieldLabel>Cell flashing</FormFieldLabel>
          <RadioButtonGroup
            value={draft.cellFlashing}
            onChange={(event) => update({ cellFlashing: event.target.value })}
            direction="horizontal"
          >
            <RadioButton label="Off" value="off" />
            <RadioButton label="All" value="all" />
            <RadioButton label="Specific cells" value="specific" />
          </RadioButtonGroup>
        </FormField>
      </StackLayout>
    );
  }

  if (currentSection === "Export") {
    content = (
      <StackLayout gap="var(--salt-spacing-200)">
        <Text>These defaults apply to new dashboards and widgets.</Text>
        <StackLayout gap={1}>
          <FormField labelPlacement="left">
            <FormFieldLabel>File format</FormFieldLabel>
            <Dropdown
              selected={draft.fileFormat}
              onSelectionChange={(_, fileFormat) => update({ fileFormat })}
            >
              <Option value="PNG" />
              <Option value="JPG" />
              <Option value="PDF" />
            </Dropdown>
          </FormField>
          <FormField labelPlacement="left">
            <FormFieldLabel>Publication style</FormFieldLabel>
            <Dropdown
              selected={draft.publicationStyle}
              onSelectionChange={(_, publicationStyle) =>
                update({ publicationStyle })
              }
            >
              <Option value="None" />
              <Option value="Print" />
              <Option value="Presentation" />
            </Dropdown>
          </FormField>
          <FormField
            labelPlacement="left"
            validationStatus={invalidWidth ? "error" : undefined}
          >
            <FormFieldLabel>Widget export width</FormFieldLabel>
            <NumberInput
              inputRef={widthRef}
              min={1}
              decimalScale={0}
              pattern={(value) =>
                /^\d*$/.test(value) && Number.isSafeInteger(Number(value))
              }
              inputProps={{
                inputMode: "numeric",
                required: true,
                "aria-invalid": invalidWidth,
              }}
              value={draft.widgetWidth}
              onChange={(_, widgetWidth) => update({ widgetWidth })}
              endAdornment={<Text fontWeight="bolder">PX</Text>}
            />
            <FormFieldHelperText>
              Enter a whole number of pixels greater than zero.
            </FormFieldHelperText>
          </FormField>
          <FormField labelPlacement="left">
            <FormFieldLabel>Dashboard size</FormFieldLabel>
            <Dropdown
              selected={draft.dashboardSize}
              onSelectionChange={(_, dashboardSize) =>
                update({ dashboardSize })
              }
            >
              <Option value="To scale" />
              <Option value="Fit to page" />
            </Dropdown>
          </FormField>
          <FormField labelPlacement="left">
            <FormFieldLabel>Include title</FormFieldLabel>
            <Dropdown
              selected={draft.includeTitle}
              onSelectionChange={(_, includeTitle) => update({ includeTitle })}
            >
              <Option value="Yes" />
              <Option value="No" />
            </Dropdown>
          </FormField>
        </StackLayout>
      </StackLayout>
    );
  }

  return (
    <StackLayout gap="var(--salt-spacing-200)">
      <H3 ref={headingRef} tabIndex={-1} style={{ margin: 0 }}>
        {currentSection}
      </H3>
      <div key={currentSection}>{content}</div>
    </StackLayout>
  );
}

const PreferencesDialogTemplate: StoryFn = () => {
  const [saved, setSaved] = useState(initialPreferences);
  const [draft, setDraft] = useState(saved);
  const update = (changes: Partial<Preferences>) => {
    setDraft((current) => ({ ...current, ...changes }));
  };
  const [open, setOpen] = useState(false);
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);
  const hasChanges = JSON.stringify(draft) !== JSON.stringify(saved);
  const discardMessageId = useId();
  const [currentSection, setCurrentSection] = useState(sections[0]);
  const [collapsed, setCollapsed] = useState(false);
  const [view, setView] = useState<"parent" | "child">("parent");
  const pendingFocus = useRef<"settings" | "category" | "width" | null>(null);
  const widthInput = useRef<HTMLInputElement | null>(null);
  const width = Number(draft.widgetWidth);
  const invalidWidth = !Number.isSafeInteger(width) || width < 1;
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);
  const restoreFocus = useRef<(() => void) | null>(null);

  // The layout remounts its panes when it crosses the breakpoint.
  const rememberFocus = (event: FocusEvent<HTMLDivElement>) => {
    const { currentTarget: layout, target } = event;
    const inNavigation = target.closest("nav");
    if (!collapsed) setView(inNavigation ? "parent" : "child");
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

  // Wait for the destination to mount after collapsed navigation or a
  // failed save in another section. Ordinary renders do not request focus.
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
  const widthRef = useCallback((node: HTMLInputElement | null) => {
    widthInput.current = node;
    if (node && pendingFocus.current === "width") {
      node.focus();
      pendingFocus.current = null;
    }
  }, []);

  const handleSectionChange = (section: string) => {
    if (collapsed) {
      pendingFocus.current = "settings";
      setView("child");
    }
    setCurrentSection(section);
  };

  const handleBack = () => {
    pendingFocus.current = "category";
    setView("parent");
  };

  const handleOpen = () => {
    setDraft(saved);
    setConfirmingDiscard(false);
    pendingFocus.current = null;
    restoreFocus.current = null;
    setView("parent");
    setOpen(true);
  };

  const focusKeepEditing = useCallback((node: HTMLButtonElement | null) => {
    node?.focus();
  }, []);

  const keepEditing = () => {
    pendingFocus.current =
      collapsed && view === "parent" ? "category" : "settings";
    setConfirmingDiscard(false);
  };

  const requestClose = () => {
    if (confirmingDiscard) {
      keepEditing();
    } else if (hasChanges) {
      setConfirmingDiscard(true);
    } else {
      setOpen(false);
    }
  };

  const handleSave = () => {
    if (invalidWidth) {
      if (widthInput.current) {
        widthInput.current.focus();
      } else {
        pendingFocus.current = "width";
        setCurrentSection("Export");
        setView("child");
      }
      return;
    }
    setSaved(draft);
    setOpen(false);
  };

  const backButton = !confirmingDiscard && collapsed && view === "child" && (
    <Button
      sentiment="accented"
      appearance="transparent"
      onClick={handleBack}
      style={{ width: stackActions ? "100%" : undefined }}
    >
      Back
    </Button>
  );
  const secondaryAction = (
    <Button
      key={confirmingDiscard ? "keep" : "cancel"}
      ref={confirmingDiscard ? focusKeepEditing : undefined}
      aria-describedby={confirmingDiscard ? discardMessageId : undefined}
      sentiment="accented"
      appearance="bordered"
      onClick={requestClose}
      style={{ width: stackActions ? "100%" : undefined }}
    >
      {confirmingDiscard ? "Keep editing" : "Cancel"}
    </Button>
  );
  const primaryAction = (
    <Button
      sentiment="accented"
      appearance="solid"
      onClick={confirmingDiscard ? () => setOpen(false) : handleSave}
      style={{ width: stackActions ? "100%" : undefined }}
    >
      {confirmingDiscard ? "Discard changes" : "Save"}
    </Button>
  );

  return (
    <>
      <Button onClick={handleOpen}>Open Preferences Dialog</Button>
      <Dialog
        style={{ minHeight: "60%" }}
        open={open}
        disableDismiss={hasChanges}
        onOpenChange={(nextOpen) => {
          // Let Escape finish propagating before switching the dialog content.
          if (!nextOpen) requestAnimationFrame(requestClose);
        }}
      >
        <DialogHeader
          header={confirmingDiscard ? "Discard changes?" : "Preferences"}
        />
        <DialogContent>
          {confirmingDiscard ? (
            <Text id={discardMessageId}>
              You’ll lose your unsaved changes across all preference sections.
            </Text>
          ) : (
            <ParentChildLayout
              gap={3}
              onFocus={rememberFocus}
              onCollapseChange={handleCollapse}
              visibleView={view}
              parent={
                <PreferencesNavigation
                  location={currentSection}
                  onChange={handleSectionChange}
                  currentItemRef={focusCategory}
                />
              }
              child={
                <PreferencesContent
                  currentSection={currentSection}
                  headingRef={focusSettings}
                  widthRef={widthRef}
                  invalidWidth={invalidWidth}
                  draft={draft}
                  update={update}
                />
              }
            />
          )}
        </DialogContent>
        <DialogActions>
          {stackActions ? (
            <StackLayout gap={1} style={{ width: "100%" }}>
              {primaryAction}
              {secondaryAction}
              {backButton}
            </StackLayout>
          ) : (
            <SplitLayout
              startItem={backButton}
              endItem={
                <StackLayout direction="row" gap={1}>
                  {secondaryAction}
                  {primaryAction}
                </StackLayout>
              }
            />
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};

export const PreferencesDialog = PreferencesDialogTemplate.bind({});

export const CollapsedPreferencesDialog = PreferencesDialogTemplate.bind({});

CollapsedPreferencesDialog.globals = {
  viewport: { value: "sm" },
};
