import { TabPanel, Tabs } from "@salt-ds/lab";
import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

it("exposes the vertical orientation and moves focus with Up and Down", async () => {
  await renderWithSalt(
    <Tabs orientation="vertical" overflowMenu={false}>
      <TabPanel label="First">First panel</TabPanel>
      <TabPanel label="Second">Second panel</TabPanel>
    </Tabs>,
  );
  await expect
    .element(page.getByRole("tablist"))
    .toHaveAttribute("aria-orientation", "vertical");
  const tabs = page.getByRole("tab");
  await tabs.first().click();
  await userEvent.keyboard("{ArrowDown}");
  await expect.element(tabs.nth(1)).toHaveFocus();
  await userEvent.keyboard("{ArrowUp}");
  await expect.element(tabs.first()).toHaveFocus();
});

it("keeps each panel named by its tab when the tab list ID changes", async () => {
  const example = (id: string) => (
    <Tabs id={id}>
      <TabPanel label="Accounts">Account balances</TabPanel>
      <TabPanel label="Payments">Recent payments</TabPanel>
    </Tabs>
  );
  const view = await renderWithSalt(example("tab:one"));
  const panel = page.getByRole("tabpanel");
  await expect.element(panel).toHaveAccessibleName(/Accounts/);

  await view.rerender(example("tab:two"));
  await expect
    .element(page.getByRole("tablist"))
    .toHaveAttribute("id", "tab:two");
  await expect.element(panel).toHaveAccessibleName(/Accounts/);
  await page.getByRole("tab", { name: "Payments" }).click();
  await expect.element(panel).toHaveAccessibleName(/Payments/);
});
