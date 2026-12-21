import { AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import {
  Circular,
  Indeterminate,
  PageLoader,
  States,
} from "../../site/src/examples/progress-next";
import { act, renderWithSalt } from "./render";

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
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });
    expect(announce).not.toHaveBeenCalled();
    await view.unmount();
  } finally {
    vi.useRealTimers();
  }
});
