import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { ToggleButtonGroupViewSwitching } from "../../site/src/examples/toggle-button/ToggleButtonGroupViewSwitching";
import { renderWithSalt } from "./render";

it("announces the latest incident count and cancels queued results on unmount", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const announce = vi.fn<AriaAnnouncer["announce"]>();
    const view = await renderWithSalt(
      <AriaAnnouncerContext.Provider value={{ announce }}>
        <ToggleButtonGroupViewSwitching />
      </AriaAnnouncerContext.Provider>,
    );
    const filter = page.getByRole("textbox", { name: "Filter incidents" });
    await vi.advanceTimersByTimeAsync(500);
    expect(announce).not.toHaveBeenCalled();
    await filter.fill("Trading");
    await vi.advanceTimersByTimeAsync(250);
    await filter.fill("queue");
    await vi.advanceTimersByTimeAsync(250);
    expect(announce).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(250);
    expect(announce.mock.calls.map(([message]) => message)).toEqual([
      "1 incident matches the filter.",
    ]);
    await filter.fill("unmatched");
    await view.unmount();
    await vi.advanceTimersByTimeAsync(500);
    expect(announce).toHaveBeenCalledTimes(1);
  } finally {
    vi.useRealTimers();
  }
});
