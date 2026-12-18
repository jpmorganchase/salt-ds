import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FlexLayout,
  StackLayout,
  type StackLayoutProps,
  useId,
  useResponsiveProp,
} from "@salt-ds/core";
import { type ElementType, type ReactElement, useRef, useState } from "react";

export const PreventAccidentalDismissal = (): ReactElement => {
  const [open, setOpen] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const descriptionId = useId();

  const handleRequestOpen = () => {
    setOpen(true);
  };

  const onOpenChange = (value: boolean) => {
    setOpen(value);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const direction: StackLayoutProps<ElementType>["direction"] =
    useResponsiveProp(
      {
        xs: "column",
        sm: "row",
      },
      "row",
    );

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
    <Button sentiment="accented" onClick={handleClose}>
      Delete
    </Button>
  );

  return (
    <>
      <Button onClick={handleRequestOpen}>Delete transaction</Button>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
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
          {direction === "column" ? (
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
