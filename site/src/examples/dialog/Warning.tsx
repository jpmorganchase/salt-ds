import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";

export const Warning = () => {
  const [open, setOpen] = useState(false);

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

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

  const giveAccess = (
    <Button key="giveAccess" sentiment="accented" onClick={handleClose}>
      Give access
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open warning dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} status="warning" size="small">
        <DialogHeader header="File access" />

        <DialogContent>
          Users will be able to make edits and modify Trades 2023 file. Give
          access anyway?
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [giveAccess, cancel] : [cancel, giveAccess]}
        </DialogActions>
      </Dialog>
    </>
  );
};
