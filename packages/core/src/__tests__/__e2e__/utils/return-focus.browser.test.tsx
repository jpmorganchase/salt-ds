import {
  Button,
  Drawer,
  Overlay,
  OverlayPanel,
  OverlayTrigger,
  SidePanel,
  SidePanelProvider,
  SidePanelTrigger,
} from "@salt-ds/core";
import { useRef, useState } from "react";
import { describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mouse } from "~browser-test-utils/pointer";
import { renderWithSalt } from "~browser-test-utils/render";

const panels = ["Drawer", "Overlay", "SidePanel"] as const;

function RecordActions({
  panel,
  restore = true,
}: {
  panel: (typeof panels)[number];
  restore?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [removed, setRemoved] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const returnFocus = restore ? addRef : false;
  const trigger = !removed && <Button>Edit record</Button>;
  const action = (
    <Button
      onClick={() => {
        setRemoved(true);
        setOpen(false);
      }}
    >
      Delete
    </Button>
  );

  return (
    <>
      <Button ref={addRef}>Add record</Button>
      {panel === "Drawer" && (
        <>
          {!removed && (
            <Button onClick={() => setOpen(true)}>Edit record</Button>
          )}
          <Drawer open={open} onOpenChange={setOpen} returnFocus={returnFocus}>
            {action}
          </Drawer>
        </>
      )}
      {panel === "Overlay" && (
        <Overlay open={open} onOpenChange={setOpen} returnFocus={returnFocus}>
          <OverlayTrigger>{trigger}</OverlayTrigger>
          <OverlayPanel>{action}</OverlayPanel>
        </Overlay>
      )}
      {panel === "SidePanel" && (
        <SidePanelProvider open={open} onOpenChange={setOpen}>
          <SidePanelTrigger>{trigger}</SidePanelTrigger>
          <SidePanel disableAnimation returnFocus={returnFocus}>
            {action}
          </SidePanel>
        </SidePanelProvider>
      )}
    </>
  );
}

const edit = () => page.getByRole("button", { name: "Edit record" });
const remove = () => page.getByRole("button", { name: "Delete" });

describe.each(panels)("%s returnFocus", (panel) => {
  it("moves focus to a surviving control when deleting the trigger", async () => {
    await renderWithSalt(<RecordActions panel={panel} />);
    await edit().click();
    await expect.element(remove()).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(remove()).not.toBeInTheDocument();
    await expect.element(edit()).not.toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: "Add record" }))
      .toHaveFocus();
  });

  it("skips focus restoration on Escape when disabled", async () => {
    await renderWithSalt(<RecordActions panel={panel} restore={false} />);
    await edit().click();
    await expect.element(remove()).toHaveFocus();
    await userEvent.keyboard("{Escape}");
    await expect.element(remove()).not.toBeInTheDocument();
    await new Promise(requestAnimationFrame);
    await expect.element(edit()).not.toHaveFocus();
  });
});

it("preserves focus when the user closes a SidePanel from its trigger", async () => {
  await renderWithSalt(<RecordActions panel="SidePanel" />);
  await edit().click();
  await expect.element(remove()).toHaveFocus();
  await userEvent.tab({ shift: true });
  await expect.element(edit()).toHaveFocus();
  await userEvent.keyboard("{Enter}");
  await expect.element(remove()).not.toBeInTheDocument();
  await expect.element(edit()).toHaveFocus();
});

it("keeps focus on the Overlay return target after an outside click", async () => {
  await renderWithSalt(<RecordActions panel="Overlay" />);
  await edit().click();
  await expect.element(remove()).toHaveFocus();
  await mouse.click({ x: 4, y: window.innerHeight - 4 });
  await expect.element(remove()).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: "Add record" }))
    .toHaveFocus();
});
