import { describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import { DeletionWithFocus } from "../../../../../../site/src/examples/dialog/DeletionWithFocus";

const deleteButton = (record: string) =>
  page.getByRole("button", { name: `Delete ${record}`, exact: true });
const dialog = () => page.getByRole("dialog", { name: "Delete record?" });

async function openDeletion(record: string) {
  await deleteButton(record).click();
  await expect.element(dialog()).toBeVisible();
  await expect
    .element(dialog())
    .toHaveAccessibleDescription(`Delete ${record}? This cannot be undone.`);
  await expect
    .element(dialog().getByRole("button", { name: "Cancel" }))
    .toHaveFocus();
}

async function confirmDeletion(record: string, nextButton: string) {
  await openDeletion(record);
  await dialog().getByRole("button", { name: "Confirm delete" }).click();

  await expect.element(dialog()).not.toBeInTheDocument();
  await expect.element(deleteButton(record)).not.toBeInTheDocument();
  await expect
    .element(page.getByRole("button", { name: nextButton, exact: true }))
    .toHaveFocus();
  await expect
    .element(page.getByRole("status"))
    .toHaveTextContent(`Deleted ${record}.`);
}

describe("Dialog deletion example", () => {
  it.each(["Cancel", "Escape"])(
    "keeps the record and returns focus to the trigger on %s",
    async (dismissal) => {
      await renderWithSalt(<DeletionWithFocus />);
      await openDeletion("Mercury");

      if (dismissal === "Cancel") {
        await dialog().getByRole("button", { name: "Cancel" }).click();
      } else {
        await userEvent.keyboard("{Escape}");
      }

      await expect.element(dialog()).not.toBeInTheDocument();
      await expect.element(deleteButton("Mercury")).toHaveFocus();
      await expect.element(page.getByRole("status")).toBeEmptyDOMElement();
    },
  );

  it("moves focus to the next record after deleting a middle record", async () => {
    await renderWithSalt(<DeletionWithFocus />);
    await confirmDeletion("Mercury", "Delete Nova");
  });

  it("moves focus to the previous record after deleting the last row", async () => {
    await renderWithSalt(<DeletionWithFocus />);
    await confirmDeletion("Nova", "Delete Mercury");
  });

  it("moves focus to Add record after deleting the only record", async () => {
    await renderWithSalt(<DeletionWithFocus />);
    await confirmDeletion("Atlas", "Delete Mercury");
    await confirmDeletion("Mercury", "Delete Nova");
    await confirmDeletion("Nova", "Add record");
    await expect.element(page.getByText("No records remain.")).toBeVisible();
  });
});
