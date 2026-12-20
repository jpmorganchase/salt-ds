import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";

export const Info = () => {
  const [open, setOpen] = useState(false);

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const close = (
    <Button
      key="close"
      appearance="bordered"
      sentiment="accented"
      onClick={handleClose}
    >
      Close
    </Button>
  );

  const seeUpdates = (
    <Button key="seeUpdates" sentiment="accented" onClick={handleClose}>
      See updates
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open info dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} status="info" size="small">
        <DialogHeader header="File update" />
        <DialogContent>
          A new version of this file is available with 26 updates.
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [seeUpdates, close] : [close, seeUpdates]}
        </DialogActions>
      </Dialog>
    </>
  );
};
