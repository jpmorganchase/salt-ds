import { useCallback, useContext, useMemo } from "react";
import { debounce } from "../utils";
import {
  type AnnounceFnOptions,
  type AriaAnnouncer,
  AriaAnnouncerContext,
} from "./AriaAnnouncerContext";
import { getAnnouncementTarget } from "./announcementRegistry";

export type useAnnouncerOptions = {
  /**
   * The time in milliseconds that `announce` waits after its last call before
   * it makes the announcement, so that only the last of several quick
   * announcements is made. When `0`, announcements are made immediately.
   * @default 0
   */
  debounce?: number;
};
export type useAriaAnnouncerHook = (
  options?: useAnnouncerOptions,
) => AriaAnnouncer;

let warnedOnce = false;
let warnedLegacyOnce = false;

export const useAriaAnnouncer: useAriaAnnouncerHook = ({
  debounce: debounceInterval = 0,
} = {}) => {
  const context = useContext(AriaAnnouncerContext);
  const baseAnnounce = useCallback(
    (announcement: string, delayOrOptions: number | AnnounceFnOptions = {}) => {
      const isLegacy = typeof delayOrOptions === "number";
      let legacyDelay: number | undefined;
      let options: AnnounceFnOptions = {};
      /** TODO remove legacy `delay` arg (number) in favour of `options` (AnnounceFnOptions) as a breaking change */
      if (isLegacy) {
        legacyDelay = delayOrOptions as number;
      } else {
        options = delayOrOptions;
      }
      const isReactAnnouncerInstalled = context?.announce;

      if (process.env.NODE_ENV !== "production") {
        if (legacyDelay !== undefined && !warnedLegacyOnce) {
          console.warn(
            "The numeric `delay` argument to `announce` is deprecated. Schedule the call with your own `setTimeout` and cancel it if the message changes or the component unmounts. `duration` controls how long the message stays in the live region after it is announced.",
          );
          warnedLegacyOnce = true;
        }
        if (!isReactAnnouncerInstalled && !warnedOnce) {
          console.warn(
            "useAriaAnnouncer is being used without an AriaAnnouncerProvider. Your application should be wrapped in an AriaAnnouncerProvider",
          );
          warnedOnce = true;
        }
      }

      function makeAnnouncement() {
        if (options.target) {
          const targetAnnouncer = getAnnouncementTarget(options.target);
          if (targetAnnouncer) {
            const { target: _target, ...targetOptions } = options;
            targetAnnouncer(announcement, targetOptions);
            return;
          }
        }

        // Allow announcements from component cleanup.
        // React runs effect cleanups in parent->child ordering, so gating announcements on a
        // hook-level mounted flag can incorrectly block announcements that occur during unmount
        // (e.g. Spinner completionAnnouncement).
        if (isReactAnnouncerInstalled) {
          context.announce(announcement, isLegacy ? legacyDelay : options);
        }
      }

      if (legacyDelay) {
        setTimeout(makeAnnouncement, legacyDelay);
      } else {
        makeAnnouncement();
      }
    },
    [context],
  );

  const announce = useMemo(
    () =>
      debounceInterval > 0
        ? debounce(baseAnnounce, debounceInterval)
        : baseAnnounce,
    [baseAnnounce, debounceInterval],
  );

  return useMemo(
    () => ({
      ...context,
      announce,
    }),
    [context, announce],
  );
};
