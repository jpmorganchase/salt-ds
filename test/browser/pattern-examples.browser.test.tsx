import { afterEach, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { AppHeader } from "../../site/src/examples/patterns/app-header/AppHeader";
import { ResponsiveReverse } from "../../site/src/examples/patterns/button-bar/ResponsiveReverse";
import {
  List as ContactList,
  WithIcons,
} from "../../site/src/examples/patterns/contact-details";
import {
  DynamicLivePreview,
  PreferenceDialog,
  StandardControls,
} from "../../site/src/examples/patterns/experience-customization";
import { CreditCard } from "../../site/src/examples/patterns/formatted-input/CreditCard";
import { Currency } from "../../site/src/examples/patterns/formatted-input/Currency";
import { PhoneNumber } from "../../site/src/examples/patterns/formatted-input/PhoneNumber";
import { PhoneNumberWithPreview } from "../../site/src/examples/patterns/formatted-input/PhoneNumberWithPreview";
import { PostalCode } from "../../site/src/examples/patterns/formatted-input/PostalCode";
import {
  Default as Shortcuts,
  WithDialog,
} from "../../site/src/examples/patterns/keyboard-shortcuts";
import { CollapsedPreferencesDialog } from "../../site/src/examples/patterns/preferences-dialog";
import { SecondaryNavigation } from "../../site/src/examples/patterns/vertical-navigation/SecondaryNavigation";
import {
  Horizontal,
  ModalWithConfirmations,
  VerticalWithCancelConfirmation,
} from "../../site/src/examples/patterns/wizard";
import { renderWithSalt } from "./render";

afterEach(async () => {
  vi.restoreAllMocks();
  await page.viewport(1280, 1024);
});

it("rejects excess currency precision and keeps valid amounts on refocus", async () => {
  await renderWithSalt(
    <>
      <Currency />
      <button type="button">After</button>
    </>,
  );
  const amount = page.getByRole("textbox", { name: "Amount" });
  await amount.fill("12.349");
  await userEvent.tab();
  await expect.element(amount).toHaveValue("12.349");
  await expect.element(amount).toHaveAttribute("aria-invalid", "true");
  await expect
    .element(page.getByText(/Value for submission/))
    .not.toBeInTheDocument();

  await amount.fill("1234.56");
  await userEvent.tab();
  await expect.element(amount).toHaveValue("1,234.56");
  await expect.element(page.getByText("1234.56")).toBeVisible();
  await amount.click();
  await expect.element(amount).toHaveValue("1234.56");
  await amount.fill("1234.567");
  await userEvent.tab();
  await amount.click();
  await expect.element(amount).toHaveValue("1234.567");
  await expect
    .element(page.getByText(/Value for submission/))
    .not.toBeInTheDocument();
});

it("filters literal punctuation in both previews and limits shortcuts to the focused preview", async () => {
  const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
  await renderWithSalt(
    <>
      <button type="button">Outside</button>
      <WithDialog />
      <Shortcuts />
    </>,
  );
  const trigger = page.getByRole("button", {
    name: "Keyboard shortcuts panel",
  });
  const dialog = page.getByRole("dialog");
  const filter = page.getByRole("textbox", { name: "Filter actions" });
  const toggle = page.getByRole("switch");
  await toggle.click();
  await filter.fill("+");
  await expect
    .element(page.getByRole("cell", { name: /Try the test action/ }))
    .toBeVisible();

  await trigger.click();
  await dialog.getByRole("switch").click();
  await dialog.getByRole("textbox").fill("(");
  await expect
    .element(dialog.getByRole("cell", { name: /Try the test action/ }))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();

  const actionKey = navigator.userAgent.includes("Mac") ? "Meta" : "Control";
  const openPanel = `{${actionKey}>}{Shift>}k{/Shift}{/${actionKey}}`;
  await page.getByRole("button", { name: "Outside" }).click();
  await userEvent.keyboard(openPanel);
  await expect.element(dialog).not.toBeInTheDocument();
  await userEvent.tab();
  await expect.element(trigger).toHaveFocus();
  await userEvent.keyboard(openPanel);
  await expect.element(dialog).toBeVisible();
  await expect.element(dialog.getByRole("textbox")).toHaveValue("");
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
  await expect.element(trigger).toHaveFocus();
  await userEvent.tab();
  await expect.element(toggle).toHaveFocus();
  await userEvent.keyboard(`{${actionKey}>}b{/${actionKey}}`);
  expect(alert).toHaveBeenCalledExactlyOnceWith(
    "Set direction to buy triggered",
  );
});

it("keeps the active page when switching between the header and drawer", async () => {
  await page.viewport(1180, 800);
  await renderWithSalt(<AppHeader />);
  const about = page.getByRole("link", { name: "About" });
  await about.click();
  await page.viewport(390, 800);
  await page.getByRole("button", { name: "Open navigation menu" }).click();
  await expect.element(about).toHaveAttribute("aria-current", "page");

  const services = page.getByRole("link", { name: "Services" });
  await services.click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  await page.viewport(1180, 800);
  await expect.element(services).toHaveAttribute("aria-current", "page");
});

it("keeps focus and tab order when the button bar reverses", async () => {
  await page.viewport(1180, 800);
  await renderWithSalt(<ResponsiveReverse />);
  const buttons = page.getByRole("button");
  const save = page.getByRole("button", { name: "Save" });
  const cancel = page.getByRole("button", { name: "Cancel" });
  await userEvent.tab();
  await expect
    .element(page.getByRole("button", { name: "Delete" }))
    .toHaveFocus();
  await userEvent.tab();
  await expect.element(cancel).toHaveFocus();
  await userEvent.tab();
  await expect.element(save).toHaveFocus();

  await page.viewport(390, 800);
  await expect.element(buttons.first()).toHaveTextContent("Save");
  await expect.element(save).toHaveFocus();
  await userEvent.tab();
  await expect.element(cancel).toHaveFocus();

  await page.viewport(1180, 800);
  await expect.element(buttons.first()).toHaveTextContent("Delete");
  await expect.element(cancel).toHaveFocus();
  await userEvent.tab();
  await expect.element(save).toHaveFocus();
});

it("shows one preferences pane on wide screens in the collapsed example and stacks XS actions", async () => {
  await renderWithSalt(<CollapsedPreferencesDialog />);
  await page.getByRole("button", { name: "Open Preferences Dialog" }).click();
  const section = page.getByRole("button", { name: "General" });
  await section.click();
  await expect
    .element(page.getByRole("heading", { name: "General" }))
    .toHaveFocus();
  const save = page.getByRole("button", { name: "Save" });
  const cancel = page.getByRole("button", { name: "Cancel" });
  const back = page.getByRole("button", { name: "Back" });
  await page.getByRole("radio", { name: "Horizontal" }).click();
  await userEvent.tab();
  await expect.element(back).toHaveFocus();
  await userEvent.tab();
  await expect.element(cancel).toHaveFocus();
  await page.viewport(400, 800);
  await expect
    .poll(() => {
      const rows = [save, cancel, back].map((button) =>
        button.element().getBoundingClientRect(),
      );
      return rows[0].bottom <= rows[1].top && rows[1].bottom <= rows[2].top;
    })
    .toBe(true);
  await expect.element(cancel).toHaveFocus();
  await back.click();
  await expect.element(section).toHaveFocus();
});

it.each([
  {
    name: "card",
    Example: CreditCard,
    valid: "5555555555554444",
    invalid: "2",
  },
  { name: "postal code", Example: PostalCode, valid: "12345", invalid: "2" },
  {
    name: "phone",
    Example: PhoneNumber,
    valid: "15551234567",
    invalid: "25551234567",
  },
  {
    name: "phone preview",
    Example: PhoneNumberWithPreview,
    valid: "15551234567",
    invalid: "25551234567",
  },
])(
  "clears the $name submission value on invalid edits and refocus",
  async ({ Example, valid, invalid }) => {
    await renderWithSalt(
      <>
        <Example />
        <button type="button">After</button>
      </>,
    );
    const field = page.getByRole("textbox").first();
    await field.fill(valid);
    await userEvent.tab();
    await expect.element(page.getByText(valid, { exact: true })).toBeVisible();
    await field.fill(invalid);
    await userEvent.tab();
    await expect.element(field).toHaveAttribute("aria-invalid", "true");
    await field.click();
    await expect
      .element(page.getByText(/Value for submission/))
      .not.toBeInTheDocument();
  },
);

it("moves keyboard focus to the section selected in secondary navigation", async () => {
  await renderWithSalt(<SecondaryNavigation />);
  for (const name of ["Overview", "Exposure", "Positions", "Limits"]) {
    await userEvent.tab();
    await expect.element(page.getByRole("link", { name })).toHaveFocus();
  }
  await userEvent.keyboard("{Enter}");
  await expect
    .element(page.getByRole("region", { name: "Limits" }))
    .toHaveFocus();
});

it("keeps invalid wizard steps visible until the required fields are filled", async () => {
  await renderWithSalt(<Horizontal />);
  const next = page.getByRole("button", { name: "Next" });
  const fullName = page.getByRole("textbox", { name: "Full name" });
  await fullName.fill("");
  await next.click();
  await expect.element(page.getByText("Full name is required.")).toBeVisible();
  await fullName.fill("Jane Doe");
  await next.click();
  await expect
    .element(page.getByRole("heading", { name: "Account type" }))
    .toBeVisible();
  await next.click();
  await expect
    .element(page.getByText("Account type is required."))
    .toBeVisible();
});

it("confirms Escape on the review step and preserves the draft until the account is created", async () => {
  await renderWithSalt(<ModalWithConfirmations />);
  await page.getByRole("button", { name: "Open wizard" }).click();
  const name = page.getByRole("textbox", { name: "Full name" });
  const next = page.getByRole("button", { name: "Next" });
  const dialog = page.getByRole("dialog");
  await name.fill("Taylor Smith");
  await next.click();
  await page.getByRole("radio", { name: /Checking Account/ }).click();
  await next.click();
  await next.click();
  await expect.element(dialog).toHaveAccessibleName(/Review and create/);

  await userEvent.keyboard("{Escape}");
  await expect
    .element(page.getByText("Are you sure you want to cancel?"))
    .toBeVisible();
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).toHaveAccessibleName(/Review and create/);
  await expect.element(name).toHaveValue("Taylor Smith");
  await page.getByRole("button", { name: "Create" }).click();
  await expect.element(dialog).toHaveAccessibleName("Account created");
  await userEvent.keyboard("{Escape}");
  await expect.element(dialog).not.toBeInTheDocument();
});

it("names the wizard cancellation warning and returns focus to the current step after No", async () => {
  await renderWithSalt(<ModalWithConfirmations />);
  await page.getByRole("button", { name: "Open wizard" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  const warning = "Are you sure you want to cancel?";
  await expect.element(page.getByRole("dialog")).toHaveAccessibleName(warning);
  await expect
    .element(page.getByRole("heading", { name: warning }))
    .toHaveFocus();
  await page.getByRole("button", { name: "No" }).click();
  const step = page.getByRole("heading", { name: /Account details/ });
  await expect
    .element(step.getByText("Account details", { exact: true }))
    .toHaveFocus();
});

it("keeps account type selections independent across wizard previews", async () => {
  await renderWithSalt(
    <>
      <Horizontal />
      <VerticalWithCancelConfirmation />
    </>,
  );
  const next = page.getByRole("button", { name: "Next" });
  await next.first().click();
  await next.nth(1).click();
  const checking = page
    .getByRole("radio", { name: /Checking Account/ })
    .first();
  const savings = page.getByRole("radio", { name: /Savings Account/ }).nth(1);
  await checking.click();
  await savings.click();
  await expect.element(checking).toBeChecked();
  await expect.element(savings).toBeChecked();
  await next.first().click();
  await next.first().click();
  await expect.element(checking).toBeChecked();
  await expect.element(savings).toBeChecked();
});

it.each([
  { Example: StandardControls, change: "Monday", initial: "Sunday" },
  { Example: DynamicLivePreview, change: "Flag only", initial: "Both" },
])(
  "isolates the $change radio option in each customization preview",
  async ({ Example, change, initial }) => {
    await renderWithSalt(
      <>
        <Example />
        <Example />
      </>,
    );
    const radio = page.getByRole("radio", { name: change }).first();
    await radio.click();
    await expect.element(radio).toBeChecked();
    await expect
      .element(page.getByRole("radio", { name: initial }).nth(1))
      .toBeChecked();
  },
);

it.each(["Cancel", "Escape"])(
  "restores saved density after %s",
  async (action) => {
    await renderWithSalt(<PreferenceDialog />);
    const open = page.getByRole("button", { name: "Open preferences dialog" });
    const dialog = page.getByRole("dialog");
    const low = dialog.getByRole("radio", { name: "Low density" });
    const medium = dialog.getByRole("radio", { name: "Medium density" });
    await open.click();
    await low.click();
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect.element(dialog).not.toBeInTheDocument();
    await open.click();
    await expect.element(low).toBeChecked();
    await medium.click();
    if (action === "Cancel") {
      await dialog.getByRole("button", { name: "Cancel" }).click();
    } else {
      await userEvent.keyboard("{Escape}");
    }
    await expect.element(dialog).not.toBeInTheDocument();
    await open.click();
    await expect.element(low).toBeChecked();
  },
);

it.each([
  { field: "Region/Country", saved: "France", discarded: "Canada" },
  {
    field: "Public holiday calendar",
    saved: "Japan (National)",
    discarded: "India (National)",
  },
])(
  "keeps the saved $field option selected after reopening and canceling edits",
  async ({ field, saved, discarded }) => {
    await renderWithSalt(<PreferenceDialog />);
    const open = page.getByRole("button", { name: "Open preferences dialog" });
    const dialog = page.getByRole("dialog");
    const dropdown = dialog.getByRole("combobox", { name: field });
    const option = page.getByRole("option", { name: saved });
    await open.click();
    await dialog.getByRole("button", { name: "Regional" }).click();
    await dropdown.click();
    await option.click();
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect.element(dialog).not.toBeInTheDocument();

    await open.click();
    await dropdown.click();
    await expect.element(option).toHaveAttribute("aria-selected", "true");
    await page.getByRole("option", { name: discarded }).click();
    await dialog.getByRole("button", { name: "Cancel" }).click();
    await expect.element(dialog).not.toBeInTheDocument();

    await open.click();
    await expect.element(dropdown).toHaveTextContent(saved);
    await dropdown.click();
    await expect.element(option).toHaveAttribute("aria-selected", "true");
    await expect
      .element(page.getByRole("option", { name: discarded }))
      .toHaveAttribute("aria-selected", "false");
  },
);

it("pairs each contact icon with its label and value", async () => {
  await renderWithSalt(<WithIcons />);
  const terms = page.getByRole("term");
  const values = page.getByRole("definition");
  for (const [index, [label, value]] of [
    ["Role", "Analyst"],
    ["Location", "London, GBR"],
    ["Phone", "+1 (212) 555-0100"],
    ["Email", "jane.doe@example.com"],
  ].entries()) {
    await expect.element(terms.nth(index)).toHaveTextContent(label);
    await expect.element(values.nth(index)).toHaveTextContent(value);
  }
});

it("announces each contact once in the dropdown", async () => {
  await renderWithSalt(<ContactList />);
  await page.getByRole("combobox").click();
  await expect
    .element(page.getByRole("option", { name: /Logan Rider/ }))
    .toHaveAccessibleName(
      "Logan Rider Phone +1 (212) 555-0101 Email logan.rider@company.com",
    );
});
