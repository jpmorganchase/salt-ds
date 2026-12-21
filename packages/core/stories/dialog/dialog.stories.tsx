import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  type DialogContentProps,
  DialogHeader,
  type DialogProps,
  StackLayout,
  Text,
  useId,
  useResponsiveProp,
} from "@salt-ds/core";
import type { Meta, StoryFn } from "@storybook/react-vite";
import {
  type ComponentProps,
  type MouseEventHandler,
  type PropsWithChildren,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";
import "./dialog.stories.css";
import { CloseIcon } from "@salt-ds/icons";

const longContent = (
  <StackLayout gap={1}>
    <Text as="p">
      Lorem Ipsum is simply dummy text of the printing and typesetting industry.
      Lorem Ipsum has been the industry's standard dummy text ever since the
      1500s, when an unknown printer took a galley of type and scrambled it to
      make a type specimen book.
    </Text>
    <Text as="p">
      It has survived not only five centuries, but also the leap into electronic
      typesetting, remaining essentially unchanged. It was popularised in the
      1960s with the release of Letraset sheets containing Lorem Ipsum passages,
      and more recently with desktop publishing software like Aldus PageMaker
      including versions of Lorem Ipsum.
    </Text>
    <Text as="p">
      It is a long established fact that a reader will be distracted by the
      readable content of a page when looking at its layout. The point of using
      Lorem Ipsum is that it has a more-or-less normal distribution of letters,
      as opposed to using 'Content here, content here', making it look like
      readable English.
    </Text>
    <Text as="p">
      Many desktop publishing packages and web page editors now use Lorem Ipsum
      as their default model text, and a search for 'lorem ipsum' will uncover
      many web sites still in their infancy. Various versions have evolved over
      the years, sometimes by accident, sometimes on purpose (injected humour
      and the like).
    </Text>
    <Text as="p">
      Contrary to popular belief, Lorem Ipsum is not simply random text. It has
      roots in a piece of classical Latin literature from 45 BC, making it over
      2000 years old. Richard McClintock, a Latin professor at Hampden-Sydney
      College in Virginia, looked up one of the more obscure Latin words,
      consectetur, from a Lorem Ipsum passage, and going through the cites of
      the word in classical literature, discovered the undoubtable source.
    </Text>
    <Text as="p">
      Lorem Ipsum comes from sections 1.10.32 and 1.10.33 of "de Finibus Bonorum
      et Malorum" (The Extremes of Good and Evil) by Cicero, written in 45 BC.
      This book is a treatise on the theory of ethics, very popular during the
      Renaissance. The first line of Lorem Ipsum, "Lorem ipsum dolor sit
      amet..", comes from a line in section 1.10.32.
    </Text>
  </StackLayout>
);

export default {
  title: "Core/Dialog",
  component: Dialog,
  args: {
    header: "Congratulations! You have created a Dialog.",
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book.",
  },
} as Meta<typeof Dialog>;

const UnmountLogger = () => {
  useEffect(() => {
    return () => {
      console.log(Date.now(), "Dummy unmount");
    };
  }, []);
  return null;
};

const CloseButton = ({
  onClick,
}: {
  onClick: MouseEventHandler<HTMLButtonElement> | undefined;
}) => (
  <Button aria-label="Close dialog" appearance="transparent" onClick={onClick}>
    <CloseIcon aria-hidden />
  </Button>
);

const DialogTemplate: StoryFn<
  Omit<DialogProps, "content"> &
    Pick<
      ComponentProps<typeof DialogHeader>,
      "header" | "preheader" | "description"
    > & {
      content: DialogContentProps["children"];
    }
> = ({
  header,
  preheader,
  description,
  content,
  id,
  size,
  open: openProp = false,
  ...args
}) => {
  const [open, setOpen] = useState(openProp);

  const handleRequestOpen = () => {
    setOpen(true);
  };

  const onOpenChange = (value: boolean) => {
    setOpen(value);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const cancel = (
    <Button
      key="cancel"
      sentiment="accented"
      appearance="transparent"
      onClick={handleClose}
    >
      Cancel
    </Button>
  );
  const previous = (
    <Button
      key="previous"
      sentiment="accented"
      appearance="bordered"
      onClick={handleClose}
    >
      Previous
    </Button>
  );
  const next = (
    <Button key="next" sentiment="accented" onClick={handleClose}>
      Next
    </Button>
  );

  return (
    <>
      <Button data-testid="dialog-button" onClick={handleRequestOpen}>
        Open dialog
      </Button>
      <Dialog
        {...args}
        open={open}
        onOpenChange={onOpenChange}
        id={id}
        size={size}
      >
        <DialogHeader
          header={header}
          preheader={preheader}
          description={description}
          actions={<CloseButton onClick={handleClose} />}
        />
        <DialogContent>
          {content}
          <UnmountLogger />
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [next, previous, cancel] : [cancel, previous, next]}
        </DialogActions>
      </Dialog>
    </>
  );
};

export const Default = DialogTemplate.bind({});
Default.args = {
  id: "Default",
};

export const LongContent = DialogTemplate.bind({});
LongContent.args = {
  style: { maxHeight: "100%" },
  header: "Congratulations! You have created a Dialog.",
  content: (
    <StackLayout style={{ maxHeight: "200px" }}>{longContent}</StackLayout>
  ),
};

export const LongContentWithAriaLabel: StoryFn<typeof Dialog> = ({
  open: openProp = false,
}) => {
  const [open, setOpen] = useState(openProp);

  const handleRequestOpen = () => {
    setOpen(true);
  };

  const onOpenChange = (value: boolean) => {
    setOpen(value);
  };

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
  const deleteAction = (
    <Button key="deleteAction" sentiment="accented" onClick={handleClose}>
      Delete
    </Button>
  );

  return (
    <>
      <Button data-testid="dialog-button" onClick={handleRequestOpen}>
        Open dialog
      </Button>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
        disableDismiss
        aria-label="Aria labelled dialog"
        style={{
          maxHeight: "100%",
        }}
        id={"user-provided-id"}
      >
        <DialogContent>
          <StackLayout style={{ maxHeight: "200px" }}>
            {longContent}
          </StackLayout>
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [deleteAction, cancel] : [cancel, deleteAction]}
        </DialogActions>
      </Dialog>
    </>
  );
};

export const Preheader = DialogTemplate.bind({});
Preheader.args = {
  header: "Congratulations! You have created a Dialog.",
  preheader: "I am a preheader",
};

const AlertDialogTemplate: StoryFn<
  DialogProps & { header: string; content: ReactNode }
> = ({
  open: openProp = false,
  status,
  header,
  size = "small",
  content,
  ...args
}) => {
  const [open, setOpen] = useState(openProp);

  const handleRequestOpen = () => {
    setOpen(true);
  };

  const onOpenChange = (value: boolean) => {
    setOpen(value);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const okRef = useRef<HTMLButtonElement>(null);
  const ok = (
    <Button key="ok" ref={okRef} sentiment="accented" onClick={handleClose}>
      Ok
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

  return (
    <>
      <Button data-testid="dialog-button" onClick={handleRequestOpen}>
        Click to open dialog
      </Button>
      <Dialog
        size={size}
        {...args}
        role="alertdialog"
        status={status}
        open={open}
        onOpenChange={onOpenChange}
        initialFocus={okRef}
      >
        <DialogHeader header={header} />
        <DialogContent>{content}</DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [ok, cancel] : [cancel, ok]}
        </DialogActions>
      </Dialog>
    </>
  );
};

export const InfoStatus = AlertDialogTemplate.bind({});
InfoStatus.args = {
  status: "info",
  header: "Info",
};

export const SuccessStatus = AlertDialogTemplate.bind({});
SuccessStatus.args = {
  status: "success",
  header: "Success",
};

export const WarningStatus = AlertDialogTemplate.bind({});
WarningStatus.args = {
  status: "warning",
  header: "Warning",
};

export const ErrorStatus = AlertDialogTemplate.bind({});
ErrorStatus.args = {
  status: "error",
  header: "Error",
};

export const MandatoryAction: StoryFn<typeof Dialog> = ({
  open: openProp = false,
}) => {
  const [open, setOpen] = useState(openProp);
  const descriptionId = useId();

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const cancel = (
    <Button
      key="cancel"
      ref={cancelRef}
      appearance="bordered"
      sentiment="accented"
      onClick={handleClose}
    >
      Cancel
    </Button>
  );
  const deleteAction = (
    <Button key="delete" sentiment="negative" onClick={handleClose}>
      Delete
    </Button>
  );

  return (
    <>
      <Button data-testid="dialog-button" onClick={() => setOpen(true)}>
        Delete transaction
      </Button>
      <Dialog
        size="small"
        status="error"
        role="alertdialog"
        aria-describedby={descriptionId}
        open={open}
        onOpenChange={setOpen}
        initialFocus={cancelRef}
        disableDismiss
      >
        <DialogHeader header="Delete transaction?" />
        <DialogContent id={descriptionId}>
          This will permanently delete transaction 1428.
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [deleteAction, cancel] : [cancel, deleteAction]}
        </DialogActions>
      </Dialog>
    </>
  );
};

MandatoryAction.storyName = "Prevent accidental dismissal";

function FakeWindow({ children }: PropsWithChildren) {
  return (
    <div className="fakeDialogWindow">
      <div className="fakeDialogWindowHeader" />
      {children}
    </div>
  );
}

export const DesktopDialog = () => {
  return (
    <StackLayout>
      <FakeWindow>
        <DialogHeader header="Window Dialog" />
        <DialogContent>Hello world!</DialogContent>
        <DialogActions>
          <Button appearance="bordered" sentiment="accented">
            Cancel
          </Button>
          <Button sentiment="accented">Save</Button>
        </DialogActions>
      </FakeWindow>

      <FakeWindow>
        <DialogHeader header="Window Dialog" />
        <DialogContent>Accent world!</DialogContent>
        <DialogActions>
          <Button appearance="bordered" sentiment="accented">
            Cancel
          </Button>
          <Button sentiment="accented">Save</Button>
        </DialogActions>
      </FakeWindow>

      <FakeWindow>
        <DialogHeader status="warning" header="Warning Dialog" />
        <DialogContent>Potential issues abound!</DialogContent>
        <DialogActions>
          <Button appearance="bordered" sentiment="accented">
            Cancel
          </Button>
          <Button sentiment="accented">Ok</Button>
        </DialogActions>
      </FakeWindow>
    </StackLayout>
  );
};

export const StickyFooter: StoryFn<typeof Dialog> = ({
  open: openProp = false,
}) => {
  const [open, setOpen] = useState(openProp);

  const handleRequestOpen = () => {
    setOpen(true);
  };

  const onOpenChange = (value: boolean) => {
    setOpen(value);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const cancel = (
    <Button
      key="cancel"
      appearance="transparent"
      sentiment="accented"
      onClick={handleClose}
    >
      Cancel
    </Button>
  );
  const previous = (
    <Button
      key="previous"
      appearance="bordered"
      sentiment="accented"
      onClick={handleClose}
    >
      Previous
    </Button>
  );
  const next = (
    <Button key="next" sentiment="accented" onClick={handleClose}>
      Next
    </Button>
  );

  return (
    <>
      <Button data-testid="dialog-button" onClick={handleRequestOpen}>
        Click to open dialog
      </Button>
      <Dialog open={open} onOpenChange={onOpenChange} className="longDialog">
        <DialogHeader
          header="Congratulations! You have created a Dialog."
          actions={<CloseButton onClick={handleClose} />}
        />
        <DialogContent>
          Lorem Ipsum is simply dummy text of the printing and typesetting
          industry. Lorem Ipsum has been the industry's standard dummy text ever
          since the 1500s, when an unknown printer took a galley of type and
          scrambled it to make a type specimen book.
        </DialogContent>
        <DialogActions
          style={{ flexDirection: stackActions ? "column" : "row" }}
        >
          {stackActions ? [next, previous, cancel] : [cancel, previous, next]}
        </DialogActions>
      </Dialog>
    </>
  );
};
