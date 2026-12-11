import { AriaAnnouncerContext } from "@salt-ds/core";
import { describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import { ClampBehavior } from "../../../../../../site/src/examples/number-input/ClampBehavior";

async function renderExample() {
  const announce = vi.fn<(message: string) => void>();
  await renderWithSalt(
    <AriaAnnouncerContext.Provider value={{ announce }}>
      <ClampBehavior />
      <button type="button">After</button>
    </AriaAnnouncerContext.Provider>,
  );
  return {
    corrections: () =>
      announce.mock.calls
        .map(([message]) => message)
        .filter((message) => message.includes("so the value was set to")),
    input: page.getByRole("spinbutton"),
    after: page.getByRole("button", { name: "After", exact: true }),
  };
}

describe("Number Input clamp example", () => {
  it.each([
    { boundary: "5", outside: "9" },
    { boundary: "0", outside: "-1" },
  ])(
    "announces every correction back to the $boundary boundary",
    async ({ boundary, outside }) => {
      const { corrections, input, after } = await renderExample();

      // First commit the boundary itself. A later clamp back to this number
      // does not trigger NumberInput's onNumberChange callback.
      await input.fill(boundary);
      await after.click();
      expect(corrections()).toEqual([]);

      for (let attempt = 1; attempt <= 2; attempt += 1) {
        await input.fill(outside);
        await after.click();

        await expect.element(input).toHaveValue(boundary);
        expect(corrections()).toEqual(
          Array(attempt).fill(
            `${outside} is outside the range 0 to 5, so the value was set to ${boundary}`,
          ),
        );
      }
    },
  );

  it("does not announce typing or in-range decimal values as clamping", async () => {
    const { corrections, input, after } = await renderExample();

    await input.fill("4");
    expect(corrections()).toEqual([]);
    await after.click();
    await expect.element(input).toHaveValue("4");
    expect(corrections()).toEqual([]);

    await input.fill("2.5");
    expect(corrections()).toEqual([]);
    await after.click();
    await expect.element(input).toHaveValue("2.5");
    expect(corrections()).toEqual([]);
  });
});
