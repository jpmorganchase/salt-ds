import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogHeader,
  FlexItem,
  FlexLayout,
  StackLayout,
  Text,
  useResponsiveProp,
} from "@salt-ds/core";
import { useState } from "react";
import { CloseButton } from "./AnnouncementDialog";
import styles from "./example.module.css";

const exampleImage = "/img/examples/exampleImage4x.png";

export const ResponsiveStackedButtonBar = () => {
  const [open, setOpen] = useState(false);

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const handleClose = () => setOpen(false);

  const remindMeLater = (
    <Button
      key="remind"
      sentiment="accented"
      appearance="transparent"
      onClick={handleClose}
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
    >
      Remind me later
    </Button>
  );
  const goToDashboard = (
    <Button
      key="dashboard"
      sentiment="accented"
      appearance="bordered"
      onClick={handleClose}
    >
      Go to dashboard
    </Button>
  );
  const tryItNow = (
    <Button key="try" sentiment="accented" onClick={handleClose}>
      Try it now
    </Button>
  );

  return (
    <>
      <Button onClick={() => setOpen(true)}>Announcement Trigger</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogHeader
          preheader="Product update"
          header="Change the viewport to see how the buttons stack"
          actions={<CloseButton onClick={handleClose} />}
          disableAccent
        />
        <DialogContent>
          <FlexLayout direction={{ xs: "column", sm: "row" }}>
            <FlexItem grow={1} basis="50%" style={{ minWidth: 0 }}>
              <StackLayout gap={1}>
                <Text>
                  We're excited to announce a powerful new analytics dashboard
                  that helps you visualize your data in real-time.
                </Text>
              </StackLayout>
            </FlexItem>
            <FlexItem
              grow={1}
              basis="50%"
              align="start"
              style={{ minWidth: 0 }}
            >
              <img
                alt=""
                src={exampleImage}
                className={styles.announcementImage}
              />
            </FlexItem>
          </FlexLayout>
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions
            ? [tryItNow, goToDashboard, remindMeLater]
            : [remindMeLater, goToDashboard, tryItNow]}
        </DialogActions>
      </Dialog>
    </>
  );
};
