import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import { ClampBehavior } from "../../../../../../site/src/examples/number-input/ClampBehavior";

async function renderExample() {
  const announce = vi.fn<AriaAnnouncer["announce"]>();
  const rendered = await renderWithSalt(
    <AriaAnnouncerContext.Provider value={{ announce }}>
      <ClampBehavior />
      <button type="button">After</button>
    </AriaAnnouncerContext.Provider>,
  );
  return {
    announce,
    rendered,
    corrections: () =>
      announce.mock.calls
        .map(([message]) => message)
        .filter((message) => message.includes("so the value was set to")),
    input: page.getByRole("spinbutton"),
    after: page.getByRole("button", { name: "After", exact: true }),
  };
}

describe("Number Input clamp example", () => {
  it("only announces typing feedback for the current draft after a pause", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      const { announce, input, after, rendered } = await renderExample();

      await input.fill("9");
      await vi.advanceTimersByTimeAsync(500);
      await input.fill("8");
      await vi.advanceTimersByTimeAsync(500);
      expect(announce).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(500);
      expect(announce).toHaveBeenCalledExactlyOnceWith(
        "8 is greater than the maximum value",
        { duration: 1000 },
      );

      // Blurring corrects the draft immediately. The pending typing feedback
      // must not follow the correction.
      await input.fill("7");
      await after.click();
      announce.mockClear();
      await vi.advanceTimersByTimeAsync(1000);
      expect(announce).not.toHaveBeenCalled();

      await input.fill("9");
      await rendered.unmount();
      await vi.advanceTimersByTimeAsync(1000);
      expect(announce).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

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
