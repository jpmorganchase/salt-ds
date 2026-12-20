import { expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { Default } from "../../site/src/examples/file-drop-zone/Default";
import { Validation } from "../../site/src/examples/file-drop-zone/Validation";
import { dropFiles } from "./interactions";
import { renderWithSalt } from "./render";

function fileInput(container: Element) {
  const input = container.querySelector('input[type="file"]');
  if (!input) throw new Error("Missing file input");
  return page.elementLocator(input);
}

it("retains browsed and dropped files together and returns focus after clearing", async () => {
  const { container } = await renderWithSalt(<Default />);
  await userEvent.upload(fileInput(container), [
    new File(["1"], "one.txt"),
    new File(["2"], "two.txt"),
  ]);
  const browse = page.getByRole("button", { name: "Browse files" });
  dropFiles(browse, [new File(["3"], "three.txt")]);
  const status = page.getByRole("status");
  await expect
    .element(status)
    .toHaveTextContent("Selected files: one.txt, two.txt, three.txt");
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect.element(status).toHaveTextContent("No files selected");
  await expect.element(browse).toHaveFocus();
});

it("checks dropped files and clears the error when a valid file is chosen", async () => {
  const { container } = await renderWithSalt(<Validation />);
  const browse = page.getByRole("button", { name: "Choose an image" });
  await expect
    .element(browse)
    .toHaveAccessibleDescription("Drop one PNG image here.");
  const status = page.getByRole("status");
  dropFiles(browse, [new File(["text"], "readme.txt", { type: "text/plain" })]);
  await expect.element(status).toHaveTextContent("Choose one PNG image.");
  const image = new File(["image"], "logo.png", { type: "image/png" });
  await userEvent.upload(fileInput(container), image);
  await expect
    .element(status)
    .toHaveTextContent("logo.png is ready to upload.");
  dropFiles(browse, [image, image]);
  await expect.element(status).toHaveTextContent("Choose one PNG image.");
});
