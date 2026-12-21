import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  type DialogProps,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";

const SizedDialog = ({
  size,
  label,
}: {
  size: DialogProps["size"];
  label: string;
}) => {
  const [open, setOpen] = useState(false);
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open {label} Dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} size={size}>
        <DialogHeader header={`${label} dialog`} />
        <DialogContent style={{ height: "100vh" }}>Content area</DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          <Button sentiment="accented" onClick={() => setOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export const Sizes = () => (
  <>
    <SizedDialog size="small" label="Small" />
    <SizedDialog size="medium" label="Medium" />
    <SizedDialog size="large" label="Large" />
  </>
);
