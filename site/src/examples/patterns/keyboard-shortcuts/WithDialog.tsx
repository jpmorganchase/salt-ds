import {
  Button,
  Dialog,
  DialogContent,
  FlexLayout,
  Kbd,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { type Ref, useState } from "react";
import { useHotkeys } from "react-hotkeys-hook";
import { displayKeyName, ShortcutList } from "./Default";
import styles from "./example.module.css";

export const WithDialog = () => {
  const [open, setOpen] = useState(false);
  const [shortcutsEnabled, setShortcutsEnabled] = useState(false);
  const handleDialogOpen = () => setOpen(true);
  const triggerRef = useHotkeys<HTMLButtonElement>(
    "mod+shift+k",
    handleDialogOpen,
    { enabled: shortcutsEnabled, preventDefault: true },
  );

  return (
    <>
      <StackLayout gap={1}>
        <Button
          ref={triggerRef as Ref<HTMLButtonElement>}
          data-testid="dialog-button"
          onClick={handleDialogOpen}
          className={styles.button}
        >
          Keyboard shortcuts panel
        </Button>
        {shortcutsEnabled && (
          <FlexLayout align="center" gap={1} wrap>
            <Text>Press </Text>
            <FlexLayout align="center" gap={0.5}>
              <Kbd>{displayKeyName("mod")}</Kbd>+
              <Kbd>{displayKeyName("shift")}</Kbd>+<Kbd>K</Kbd>
            </FlexLayout>
            <Text>while the button has focus to open the panel.</Text>
          </FlexLayout>
        )}
      </StackLayout>
      <Dialog
        aria-label="Keyboard shortcuts"
        open={open}
        onOpenChange={setOpen}
        size="medium"
        className={styles.dialog}
      >
        <DialogContent>
          <ShortcutList
            shortcutsEnabled={shortcutsEnabled}
            setShortcutsEnabled={setShortcutsEnabled}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};
