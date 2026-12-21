import { Button, StackLayout, useResponsiveProp } from "@salt-ds/core";

export const ResponsiveReverse = () => {
  const stackActions = useResponsiveProp({ xs: true, sm: false }, false);

  const deleteAction = (
    <Button
      key="delete"
      appearance="transparent"
      style={{ marginInlineEnd: stackActions ? undefined : "auto" }}
    >
      Delete
    </Button>
  );
  const cancel = (
    <Button key="cancel" appearance="bordered">
      Cancel
    </Button>
  );
  const save = (
    <Button key="save" sentiment="accented">
      Save
    </Button>
  );

  return (
    <StackLayout
      direction={stackActions ? "column" : "row"}
      gap={1}
      style={{ width: "40vw" }}
    >
      {stackActions
        ? [save, cancel, deleteAction]
        : [deleteAction, cancel, save]}
    </StackLayout>
  );
};
