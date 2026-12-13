import { Tooltray } from "@salt-ds/lab";
import { expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

it("gives a named tooltray a group role unless a role is supplied", async () => {
  const { rerender } = await renderWithSalt(
    <Tooltray aria-label="Editing">
      <button type="button">Undo</button>
    </Tooltray>,
  );
  await expect
    .element(page.getByRole("group", { name: "Editing" }))
    .toBeInTheDocument();

  await rerender(
    <Tooltray role="toolbar" aria-label="Editing">
      <button type="button">Undo</button>
    </Tooltray>,
  );
  await expect
    .element(page.getByRole("toolbar", { name: "Editing" }))
    .toBeInTheDocument();
});
