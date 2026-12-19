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
import { type FocusEventHandler, useCallback, useState } from "react";
import { usePreferencesLayout } from "../../../../../site/src/examples/parent-child-layout/PreferencesDialog";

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
  id,
  onFocus,
  location,
  onChange,
}: {
  id: string;
  onFocus: FocusEventHandler<HTMLElement>;
  location: string;
  onChange: (location: string) => void;
}) {
  return (
    <VerticalNavigation
      onFocus={onFocus}
      aria-label="Preferences sections"
      appearance="indicator"
      style={{ minWidth: "20ch" }}
    >
      {sections.map((item) => (
        <VerticalNavigationItem key={item} active={location === item}>
          <VerticalNavigationItemContent>
            <VerticalNavigationItemTrigger
              id={`${id}-${item}`}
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
  id,
  onFocus,
  currentSection,
  invalidWidth,
  draft,
  update,
}: {
  id: string;
  onFocus: FocusEventHandler<HTMLElement>;
  currentSection: string;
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
          <Input id={`${id}-name`} defaultValue="User name" readOnly />
        </FormField>
        <FormField>
          <FormFieldLabel>Company</FormFieldLabel>
          <Input id={`${id}-company`} defaultValue="Company" readOnly />
        </FormField>
        <FormField>
          <FormFieldLabel>Email</FormFieldLabel>
          <Input id={`${id}-email`} defaultValue="user@example.com" readOnly />
          <FormFieldHelperText>
            This is managed by your company.
          </FormFieldHelperText>
        </FormField>
        <FormField>
          <FormFieldLabel>Security type</FormFieldLabel>
          <Dropdown
            id={`${id}-securityType`}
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
            inputProps={{ id: `${id}-autoLaunch` }}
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
            <RadioButton
              label="Horizontal"
              value="horizontal"
              inputProps={{ id: `${id}-horizontal` }}
            />
            <RadioButton
              label="Vertical"
              value="vertical"
              inputProps={{ id: `${id}-vertical` }}
            />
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
            <RadioButton
              label="Small"
              value="small"
              inputProps={{ id: `${id}-small` }}
            />
            <RadioButton
              label="Medium"
              value="medium"
              inputProps={{ id: `${id}-medium` }}
            />
            <RadioButton
              label="Large"
              value="large"
              inputProps={{ id: `${id}-large` }}
            />
          </RadioButtonGroup>
        </FormField>
        {gridSwitches.map(([field, label]) => (
          <FormField key={field} labelPlacement="left">
            <FormFieldLabel>{label}</FormFieldLabel>
            <Switch
              inputProps={{ id: `${id}-${field}` }}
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
            <RadioButton
              label="Off"
              value="off"
              inputProps={{ id: `${id}-off` }}
            />
            <RadioButton
              label="All"
              value="all"
              inputProps={{ id: `${id}-all` }}
            />
            <RadioButton
              label="Specific cells"
              value="specific"
              inputProps={{ id: `${id}-specific` }}
            />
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
              id={`${id}-fileFormat`}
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
              id={`${id}-publicationStyle`}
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
              min={1}
              decimalScale={0}
              pattern={(value) =>
                /^\d*$/.test(value) && Number.isSafeInteger(Number(value))
              }
              inputProps={{
                id: `${id}-widgetWidth`,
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
              id={`${id}-dashboardSize`}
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
              id={`${id}-includeTitle`}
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
    <StackLayout gap="var(--salt-spacing-200)" onFocus={onFocus}>
      <H3 id={`${id}-heading`} tabIndex={-1} style={{ margin: 0 }}>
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
  const layout = usePreferencesLayout(currentSection);
  const { id, view, collapsed } = layout;
  const width = Number(draft.widgetWidth);
  const invalidWidth = !Number.isSafeInteger(width) || width < 1;
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const handleSectionChange = (section: string) => {
    setCurrentSection(section);
    if (collapsed) layout.show("child");
  };

  const handleOpen = () => {
    setDraft(saved);
    setConfirmingDiscard(false);
    layout.reset();
    setOpen(true);
  };

  const focusKeepEditing = useCallback((node: HTMLButtonElement | null) => {
    node?.focus();
  }, []);

  const keepEditing = () => {
    layout.show(view);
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
      setCurrentSection("Export");
      layout.show("child", "widgetWidth");
      return;
    }
    setSaved(draft);
    setOpen(false);
  };

  const backButton = !confirmingDiscard && collapsed && view === "child" && (
    <Button
      key="back"
      id={`${id}-back`}
      onFocus={layout.rememberFocus("child")}
      sentiment="accented"
      appearance="transparent"
      onClick={() => layout.show("parent")}
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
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
    >
      {confirmingDiscard ? "Keep editing" : "Cancel"}
    </Button>
  );
  const primaryAction = (
    <Button
      key={confirmingDiscard ? "discard" : "save"}
      sentiment="accented"
      appearance="solid"
      onClick={confirmingDiscard ? () => setOpen(false) : handleSave}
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
              ref={layout.layoutRef}
              onCollapseChange={layout.onCollapseChange}
              visibleView={view}
              parent={
                <PreferencesNavigation
                  id={id}
                  onFocus={layout.rememberFocus("parent")}
                  location={currentSection}
                  onChange={handleSectionChange}
                />
              }
              child={
                <PreferencesContent
                  id={id}
                  onFocus={layout.rememberFocus("child")}
                  currentSection={currentSection}
                  invalidWidth={invalidWidth}
                  draft={draft}
                  update={update}
                />
              }
            />
          )}
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions
            ? [primaryAction, secondaryAction, backButton]
            : [backButton, secondaryAction, primaryAction]}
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
