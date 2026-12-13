import { type AriaAnnouncer, AriaAnnouncerContext } from "@salt-ds/core";
import { expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";
import { ResultCount } from "../../../../../../site/src/examples/aria-announcer/ResultCount";

it("announces the latest count only while the results are present", async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  try {
    const announce = vi.fn<AriaAnnouncer["announce"]>();
    const messages = () => announce.mock.calls.map(([message]) => message);
    const rendered = await renderWithSalt(
      <AriaAnnouncerContext.Provider value={{ announce }}>
        <ResultCount />
      </AriaAnnouncerContext.Provider>,
    );
    const input = page.getByRole("textbox", { name: "Filter currencies" });

    await vi.advanceTimersByTimeAsync(500);
    expect(announce).not.toHaveBeenCalled();

    await input.fill("dollar");
    await vi.advanceTimersByTimeAsync(250);
    await input.fill("euro");
    await vi.advanceTimersByTimeAsync(250);
    expect(announce).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(250);
    expect(messages()).toEqual(["1 currency"]);

    await input.fill("");
    await vi.advanceTimersByTimeAsync(500);
    expect(messages()).toEqual(["1 currency", "9 currencies"]);

    await input.fill("yen");
    await rendered.unmount();
    await vi.advanceTimersByTimeAsync(500);
    expect(announce).toHaveBeenCalledTimes(2);
  } finally {
    vi.useRealTimers();
  }
});
