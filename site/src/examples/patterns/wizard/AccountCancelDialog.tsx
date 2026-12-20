import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  useResponsiveProp,
} from "@salt-ds/core";
import type { ConfirmationDialogProps } from "./AccountCreatedDialog";

export const CancelActions = ({
  onContinue,
  onConfirm,
}: {
  onContinue: () => void;
  onConfirm: () => void;
}) => {
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const no = (
    <Button
      key="continue"
      appearance="bordered"
      sentiment="accented"
      onClick={onContinue}
    >
      No
    </Button>
  );

  const yes = (
    <Button key="confirm" sentiment="accented" onClick={onConfirm}>
      Yes
    </Button>
  );

  return (
    <DialogActions style={{ flexDirection: stackActions ? "column" : "row" }}>
      {stackActions ? [yes, no] : [no, yes]}
    </DialogActions>
  );
};

export const AccountCancelDialog = ({
  open,
  onOpenChange,
  onConfirm,
}: ConfirmationDialogProps) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      status="warning"
      size="small"
    >
      <DialogHeader header="Are you sure you want to cancel" />
      <DialogContent>
        Any updates you've made so far will be lost after you confirm
        cancellation.
      </DialogContent>
      <CancelActions
        onContinue={() => onOpenChange(false)}
        onConfirm={onConfirm}
      />
    </Dialog>
  );
};
