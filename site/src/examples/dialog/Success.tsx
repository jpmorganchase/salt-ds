import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";

export const Success = () => {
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

  const file = (
    <Button key="file" sentiment="accented" onClick={handleClose}>
      Go to file
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open success dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} status="success" size="small">
        <DialogHeader header="File uploaded" />
        <DialogContent>
          File has been successfully uploaded to the shared drive.
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [file, close] : [close, file]}
        </DialogActions>
      </Dialog>
    </>
  );
};
