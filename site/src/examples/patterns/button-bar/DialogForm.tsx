import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";
import { formFields } from "./SingleStepForm";

export const DialogForm = () => {
  const [open, setOpen] = useState(false);
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const handleClose = () => {
    setOpen(false);
  };

  const save = (
    <Button
      key="save"
      appearance="transparent"
      onClick={handleClose}
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
    >
      Save as draft
    </Button>
  );
  const cancel = (
    <Button key="cancel" appearance="bordered" onClick={handleClose}>
      Cancel
    </Button>
  );
  const submit = (
    <Button key="submit" sentiment="accented" onClick={handleClose}>
      Submit
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open default dialog</Button>
      <Dialog
        aria-label="Form"
        open={open}
        onOpenChange={setOpen}
        style={{ width: "378px" }}
      >
        <DialogContent>{formFields}</DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [submit, cancel, save] : [save, cancel, submit]}
        </DialogActions>
      </Dialog>
    </>
  );
};
