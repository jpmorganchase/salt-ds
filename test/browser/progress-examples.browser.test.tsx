import { AriaAnnouncerContext } from "@salt-ds/core";
import { composeStories } from "@storybook/react-vite";
import { expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import * as progressStories from "~stories/progress/progress.stories";
import { Circular } from "../../site/src/examples/progress-next/Circular";
import { Delay } from "../../site/src/examples/progress-next/Delay";
import { Indeterminate } from "../../site/src/examples/progress-next/Indeterminate";
import { PageLoader } from "../../site/src/examples/progress-next/PageLoader";
import { States } from "../../site/src/examples/progress-next/States";
import { act, renderWithSalt } from "./render";

const { Delay: DelayStory } = composeStories(progressStories);

async function advanceTime(milliseconds: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(milliseconds);
  });
}

it.each([
  { preview: "site", Example: Delay, quick: "quick", slow: "slow" },
  {
    preview: "Storybook",
    Example: DelayStory,
    quick: "0.6 second",
    slow: "4 second",
  },
])(
  "prevents restarting each running task in the $preview delay example",
  async ({ Example, quick, slow }) => {
    vi.useFakeTimers();
    try {
      await renderWithSalt(<Example />);
      const startQuick = page.getByRole("button", {
        name: `Start a ${quick} task`,
      });
      const startSlow = page.getByRole("button", {
        name: `Start a ${slow} task`,
      });
      await startQuick.click();
      await expect.element(startQuick).toBeDisabled();
      await expect.element(startSlow).toBeEnabled();
      await startSlow.click();
      await expect.element(startSlow).toBeDisabled();

      await advanceTime(600);
      await expect.element(startQuick).toBeEnabled();
      await expect
        .element(page.getByRole("progressbar"))
        .not.toBeInTheDocument();
      await advanceTime(400);
      await expect
        .element(page.getByRole("progressbar"))
        .toHaveAccessibleName("Slow task");
      await advanceTime(3000);
      await expect.element(startSlow).toBeEnabled();
      await expect
        .element(page.getByRole("progressbar"))
        .not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  },
);

it("keeps static documentation previews silent on load and on repeat", async () => {
  vi.useFakeTimers();
  try {
    const announce = vi.fn();
    const view = await renderWithSalt(
      <AriaAnnouncerContext.Provider value={{ announce }}>
        <Indeterminate />
        <Circular />
        <States />
        <PageLoader />
      </AriaAnnouncerContext.Provider>,
    );
    await advanceTime(5000);
    expect(announce).not.toHaveBeenCalled();
    await view.unmount();
  } finally {
    vi.useRealTimers();
  }
});
