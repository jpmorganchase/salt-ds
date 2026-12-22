import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FormField,
  FormFieldLabel,
  Input,
  useResponsiveProp,
} from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import { useState } from "react";

export const Preheader = () => {
  const [open, setOpen] = useState(false);

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const closeButton = (
    <Button
      aria-label="Close dialog"
      appearance="transparent"
      onClick={handleClose}
    >
      <CloseIcon aria-hidden />
    </Button>
  );

  const cancel = (
    <Button
      key="cancel"
      appearance="bordered"
      sentiment="accented"
      onClick={handleClose}
    >
      Cancel
    </Button>
  );

  const subscribe = (
    <Button key="subscribe" sentiment="accented" onClick={handleClose}>
      Subscribe
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open dialog with preheader</Button>
      <Dialog open={open} onOpenChange={setOpen} size="small">
        <DialogHeader
          header="Subscribe"
          preheader="Receive emails about the latest updates"
          actions={closeButton}
        />
        <DialogContent>
          <FormField necessity="asterisk">
            <FormFieldLabel> Email </FormFieldLabel>
            <Input defaultValue="Email Address" />
          </FormField>
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [subscribe, cancel] : [cancel, subscribe]}
        </DialogActions>
      </Dialog>
    </>
  );
};
