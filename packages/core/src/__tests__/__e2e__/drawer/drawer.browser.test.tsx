import {
  Button,
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  Text,
} from "@salt-ds/core";
import { CloseIcon } from "@salt-ds/icons";
import { composeStories } from "@storybook/react-vite";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import * as drawerStories from "~stories/drawer/drawer.stories";

const {
  Default,
  OptionalCloseAction,
  InitialFocusIndex,
  InitialFocusRef,
  HeaderAndFooter,
} = composeStories(drawerStories);

const headingName = "Payments Check deposit #1278";
const longText = "Pending transaction review. ".repeat(200);

const CloseButton = () => (
  <Button aria-label="Close drawer" appearance="transparent">
    <CloseIcon aria-hidden />
  </Button>
);

afterEach(() => {
  vi.restoreAllMocks();
});

function dismissViaScrim() {
  page
    .getByTestId("scrim")
    .element()
    .dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        composed: true,
        pointerType: "mouse",
      }),
    );
}

describe("GIVEN a Drawer", () => {
  it("closes from the close action", async () => {
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});
    await renderWithSalt(<Default />);

    await page.getByRole("button", { name: "Open Primary Drawer" }).click();
    await expect.element(page.getByTestId("scrim")).toBeInTheDocument();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Close drawer" }))
      .toHaveFocus();
    const callCount = consoleSpy.mock.calls.length;

    await page.getByRole("button", { name: "Close drawer" }).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    expect(consoleSpy).toHaveBeenCalledTimes(callCount + 1);
  });

  it("closes from the scrim", async () => {
    await renderWithSalt(<Default />);

    await page.getByRole("button", { name: "Open Secondary Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    dismissViaScrim();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("dismisses on Escape", async () => {
    await renderWithSalt(<Default disableScrim />);
    await page.getByRole("button", { name: "Open Primary Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await expect.element(page.getByTestId("scrim")).not.toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("disableDismiss ignores the scrim but still permits Escape", async () => {
    await renderWithSalt(<Default disableDismiss />);
    await page.getByRole("button", { name: "Open Primary Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    dismissViaScrim();
    await expect.element(page.getByRole("dialog")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("traps focus when a close action is present", async () => {
    await renderWithSalt(<Default />);
    const closeButton = page.getByRole("button", { name: "Close drawer" });
    await page.getByRole("button", { name: "Open Primary Drawer" }).click();
    await expect.element(closeButton).toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    await expect.element(closeButton).toHaveFocus();
  });

  it("makes background content inert", async () => {
    await renderWithSalt(<Default disableScrim />);
    const openButton = page.getByRole("button", {
      name: "Open Primary Drawer",
    });
    await openButton.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await expect
      .poll(() => openButton.element().closest("[inert]") !== null)
      .toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect
      .poll(() => openButton.element().closest("[inert]") === null)
      .toBe(true);
  });

  it("closes a drawer without a close button from the scrim", async () => {
    await renderWithSalt(<OptionalCloseAction />);

    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    dismissViaScrim();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes a drawer without a close button with Escape", async () => {
    await renderWithSalt(<OptionalCloseAction />);

    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("traps focus without a close button", async () => {
    await renderWithSalt(<OptionalCloseAction />);
    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    const firstField = page.getByRole("textbox", { name: "House no." });
    await expect.element(firstField).toHaveFocus();
    for (let index = 0; index < 7; index += 1) {
      await userEvent.tab();
    }
    await expect.element(firstField).toHaveFocus();
  });

  it("focuses the first focusable element", async () => {
    await renderWithSalt(<OptionalCloseAction />);
    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect
      .element(page.getByRole("textbox", { name: "House no." }))
      .toHaveFocus();
  });

  it("returns focus to the trigger when closed from the close button", async () => {
    await renderWithSalt(<Default />);
    const openButton = page.getByRole("button", {
      name: "Open Primary Drawer",
    });

    await openButton.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();

    await page.getByRole("button", { name: "Close drawer" }).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(openButton).toHaveFocus();
  });

  it("returns focus to the trigger when dismissed with Escape", async () => {
    await renderWithSalt(<Default />);
    const openButton = page.getByRole("button", {
      name: "Open Primary Drawer",
    });

    await openButton.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();

    await userEvent.keyboard("{Escape}");
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
    await expect.element(openButton).toHaveFocus();
  });

  it("supports an action configured to close the drawer", async () => {
    await renderWithSalt(<OptionalCloseAction />);
    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Submit" }).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it.each([
    ["tabbable index", InitialFocusIndex],
    ["provided ref", InitialFocusRef],
  ] as const)("supports initial focus by %s", async (_name, Story) => {
    await renderWithSalt(<Story />);
    await page.getByRole("button", { name: "Open Drawer" }).click();
    await expect
      .element(page.getByRole("textbox", { name: "Third" }))
      .toHaveFocus();
  });

  it("exposes overflowing content as a region reachable by keyboard", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    await page.getByRole("button", { name: "Open Drawer" }).click();

    const content = page.getByRole("region", { name: headingName });
    await expect.element(content).toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Close drawer" }))
      .toHaveFocus();
    await userEvent.tab();
    await expect.element(content).toHaveFocus();
  });

  it("shows an overflow divider until the content is fully scrolled", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    await page.getByRole("button", { name: "Open Drawer" }).click();

    const region = page.getByRole("region");
    await expect.element(region).toBeVisible();
    await expect
      .poll(() =>
        region.element().classList.contains("saltDrawerContent-scrollBottom"),
      )
      .toBe(true);

    const scrollContainer = region.element();
    scrollContainer.scrollTop = scrollContainer.scrollHeight;
    await expect
      .poll(() =>
        region.element().classList.contains("saltDrawerContent-scrollBottom"),
      )
      .toBe(false);
  });

  it("shows no overflow divider when the content fits", async () => {
    await renderWithSalt(
      <Drawer open position="right" style={{ width: 400 }}>
        <DrawerHeader
          header="Add your delivery details"
          actions={<CloseButton />}
        />
        <DrawerContent>
          <Text>Pending transaction review</Text>
        </DrawerContent>
      </Drawer>,
    );

    await expect
      .poll(() =>
        page
          .getByRole("dialog")
          .element()
          .querySelector(".saltDrawerContent-inner")
          ?.classList.contains("saltDrawerContent-scrollBottom"),
      )
      .toBe(false);
  });

  it("falls back to the drawer's aria-label to name the content region", async () => {
    await renderWithSalt(
      <Drawer
        open
        position="right"
        style={{ width: 400 }}
        aria-label="Notifications"
      >
        <DrawerHeader actions={<CloseButton />} />
        <DrawerContent>
          <Text>{longText}</Text>
        </DrawerContent>
      </Drawer>,
    );

    const region = page.getByRole("region", { name: "Notifications" });
    await expect.element(region).toBeVisible();
    await expect.element(region).toHaveAttribute("tabindex", "0");
  });

  it("makes content a focusable region when it grows after opening", async () => {
    function GrowingContent() {
      const [expanded, setExpanded] = useState(false);
      return (
        <Drawer open position="right" style={{ width: 400 }}>
          <DrawerHeader
            header="Report"
            actions={
              <Button onClick={() => setExpanded(true)}>Show details</Button>
            }
          />
          <DrawerContent>{expanded ? longText : "Summary"}</DrawerContent>
        </Drawer>
      );
    }

    await renderWithSalt(<GrowingContent />);
    const region = page.getByRole("region", { name: "Report" });
    await expect.element(region).not.toBeInTheDocument();

    await page.getByRole("button", { name: "Show details" }).click();
    await expect.element(region).toHaveAttribute("tabindex", "0");
    await userEvent.tab();
    await expect.element(region).toHaveFocus();
  });

  it("keeps a single pixel of overflow out of the tab order", async () => {
    await renderWithSalt(
      <Drawer open position="right" style={{ width: 400 }}>
        <DrawerHeader header="Details" actions={<Button>Close</Button>} />
        <DrawerContent style={{ height: 100, flex: "0 0 auto", padding: 0 }}>
          <div style={{ height: 99 }}>Details</div>
        </DrawerContent>
        <DrawerFooter>
          <Button>Continue</Button>
        </DrawerFooter>
      </Drawer>,
    );

    await page.getByRole("button", { name: "Close" }).click();
    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "Continue" }))
      .toHaveFocus();
    await expect.element(page.getByRole("region")).not.toBeInTheDocument();
  });
});

describe("GIVEN a Drawer with sections nested in a fragment", () => {
  it("still applies the sectioned layout", async () => {
    await renderWithSalt(
      <Drawer
        open
        position="right"
        style={{ width: 400 }}
        aria-label="Notifications"
      >
        <DrawerHeader actions={<CloseButton />} />
        <DrawerContent>
          <Text>Pending transaction review</Text>
        </DrawerContent>
      </Drawer>,
    );

    await expect
      .element(page.getByRole("dialog"))
      .toHaveClass("saltDrawer-sectioned");
  });
});

describe("GIVEN a Drawer with a DrawerHeader", () => {
  it("names and describes the drawer from the header", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    await page.getByRole("button", { name: "Open Drawer" }).click();

    const drawer = page.getByRole("dialog");
    await expect.element(drawer).toHaveAccessibleName(headingName);
    await expect
      .element(drawer)
      .toHaveAccessibleDescription("Pending transaction review");
    await expect
      .element(page.getByRole("heading", { level: 2, name: headingName }))
      .toBeVisible();
  });

  it("closes from a close button placed in the header actions", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    await page.getByRole("button", { name: "Open Drawer" }).click();

    const closeButton = page.getByRole("button", { name: "Close drawer" });
    await expect.element(closeButton).toHaveFocus();
    await closeButton.click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("leaves content that fits out of the tab order", async () => {
    await renderWithSalt(
      <Drawer open position="right" style={{ width: 400 }}>
        <DrawerHeader header="Check deposit #1278" actions={<CloseButton />} />
        <DrawerContent>
          <Text>Pending transaction review</Text>
        </DrawerContent>
      </Drawer>,
    );

    const closeButton = page.getByRole("button", { name: "Close drawer" });
    await expect.element(closeButton).toHaveFocus();
    await expect.element(page.getByRole("region")).not.toBeInTheDocument();
    await userEvent.tab();
    await expect.element(closeButton).toHaveFocus();
  });

  it("restores the drawer's own labelling when the header is removed", async () => {
    function TogglingHeader() {
      const [showHeader, setShowHeader] = useState(true);

      return (
        <Drawer
          open
          position="right"
          style={{ width: 400 }}
          aria-label="Delivery details"
        >
          {showHeader && (
            <DrawerHeader
              header="Check deposit #1278"
              description="Pending transaction review"
            />
          )}
          <DrawerContent>
            <Button onClick={() => setShowHeader(false)}>Remove header</Button>
          </DrawerContent>
        </Drawer>
      );
    }

    await renderWithSalt(<TogglingHeader />);

    const drawer = page.getByRole("dialog");
    await expect.element(drawer).toHaveAccessibleName("Check deposit #1278");
    await expect
      .element(drawer)
      .toHaveAccessibleDescription("Pending transaction review");

    await page.getByRole("button", { name: "Remove header" }).click();
    await expect.element(drawer).toHaveAccessibleName("Delivery details");
    await expect.element(drawer).not.toHaveAccessibleDescription();
  });

  it("supports a header that only carries actions", async () => {
    await renderWithSalt(
      <Drawer
        open
        position="right"
        style={{ width: 400 }}
        aria-label="Notifications"
      >
        <DrawerHeader actions={<CloseButton />} />
        <DrawerContent>
          <Text>Pending transaction review</Text>
        </DrawerContent>
      </Drawer>,
    );

    const drawer = page.getByRole("dialog");
    await expect.element(drawer).toHaveAccessibleName("Notifications");
    await expect.element(drawer).not.toHaveAttribute("aria-labelledby");
    await expect
      .element(page.getByRole("heading", { level: 2 }))
      .not.toBeInTheDocument();
    await expect
      .element(page.getByRole("button", { name: "Close drawer" }))
      .toBeVisible();
  });
});

describe("GIVEN a Drawer with DrawerFooter", () => {
  it("places the actions last in the focus order", async () => {
    await renderWithSalt(
      <Drawer open position="right" style={{ width: 400 }}>
        <DrawerHeader
          header="Add your delivery details"
          actions={<CloseButton />}
        />
        <DrawerContent>
          <Button>Content action</Button>
        </DrawerContent>
        <DrawerFooter>
          <Button>Cancel</Button>
          <Button>Save</Button>
        </DrawerFooter>
      </Drawer>,
    );

    const closeButton = page.getByRole("button", { name: "Close drawer" });
    await expect.element(closeButton).toHaveFocus();

    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "Content action" }))
      .toHaveFocus();

    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "Cancel" }))
      .toHaveFocus();

    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "Save" }))
      .toHaveFocus();

    await userEvent.tab();
    await expect.element(closeButton).toHaveFocus();
  });

  it("supports actions configured to close the drawer", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    const openButton = page.getByRole("button", { name: "Open Drawer" });

    await openButton.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Save" }).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();

    await openButton.click();
    await expect.element(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cancel" }).click();
    await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  });

  it("keeps the footer pinned to the bottom while the content scrolls", async () => {
    await renderWithSalt(<HeaderAndFooter />);
    await page.getByRole("button", { name: "Open Drawer" }).click();

    const drawerElement = page.getByRole("dialog").element();
    const rectOf = (selector: string) => {
      const section = drawerElement.querySelector(selector);
      if (!section) throw new Error(`${selector} was not rendered`);
      return section.getBoundingClientRect();
    };

    const region = page.getByRole("region");
    await expect.element(region).toBeVisible();

    const footerBottom = rectOf(".saltDrawerFooter").bottom;
    const headerTop = rectOf(".saltDrawerHeader").top;
    const drawerPaddingBottom = Number.parseFloat(
      getComputedStyle(drawerElement).paddingBottom,
    );
    expect(footerBottom).toBeCloseTo(
      drawerElement.getBoundingClientRect().bottom - drawerPaddingBottom,
      1,
    );

    const scrollContainer = region.element();
    scrollContainer.scrollTop = scrollContainer.scrollHeight;
    await expect.poll(() => scrollContainer.scrollTop).toBeGreaterThan(0);

    expect(rectOf(".saltDrawerFooter").bottom).toBeCloseTo(footerBottom, 1);
    expect(rectOf(".saltDrawerHeader").top).toBeCloseTo(headerTop, 1);
  });
});
