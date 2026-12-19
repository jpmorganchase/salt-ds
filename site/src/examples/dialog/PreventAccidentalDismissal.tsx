import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FlexLayout,
  StackLayout,
  useId,
  useResponsiveProp,
} from "@salt-ds/core";
import { useRef, useState } from "react";

export const PreventAccidentalDismissal = () => {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const cancel = (
    <Button
      ref={cancelRef}
      appearance="bordered"
      sentiment="accented"
      onClick={handleClose}
    >
      Cancel
    </Button>
  );

  const deleteAction = (
    <Button sentiment="negative" onClick={handleClose}>
      Delete
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete transaction</Button>
      <Dialog
        role="alertdialog"
        open={open}
        onOpenChange={setOpen}
        initialFocus={cancelRef}
        disableDismiss
        size="small"
        status="error"
        aria-describedby={descriptionId}
      >
        <DialogHeader header="Delete transaction?" />
        <DialogContent id={descriptionId}>
          This will permanently delete transaction 1428.
        </DialogContent>
        <DialogActions>
          {stackActions ? (
            <StackLayout gap={1} style={{ width: "100%" }}>
              {deleteAction}
              {cancel}
            </StackLayout>
          ) : (
            <FlexLayout gap={1}>
              {cancel}
              {deleteAction}
            </FlexLayout>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
};
