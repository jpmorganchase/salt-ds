import { computeAccessibleName, getRole } from "dom-accessibility-api";
import { beforeEach } from "vitest";
import { commands } from "vitest/browser";

function describeTarget(target: Element) {
  return {
    role: getRole(target) ?? target.localName,
    name: computeAccessibleName(target),
    tabIndex: target instanceof HTMLElement ? target.tabIndex : undefined,
    checked: target.getAttribute("aria-checked") ?? undefined,
  };
}

function chord(event: KeyboardEvent) {
  const modifiers = ["Control", "Alt", "Shift", "Meta"].filter(
    (key) => key !== event.key && event.getModifierState(key),
  );
  return [...modifiers, event.key].join("+");
}

type Observation = {
  event: string;
  key?: string;
  trusted?: boolean;
  target: ReturnType<typeof describeTarget>;
};

declare module "vitest/browser" {
  interface BrowserCommands {
    recordKeyboard: (events: Observation[]) => Promise<void>;
  }
}

// Only loaded by test:components:investigate. Sample in capture phase so a
// transient destination is still visible if a later handler moves focus.
beforeEach(() => {
  const events: Observation[] = [];
  function observe(event: Event) {
    if (!(event.target instanceof Element)) return;
    events.push({
      event: event.type,
      key: event instanceof KeyboardEvent ? chord(event) : undefined,
      trusted: event.isTrusted,
      target: describeTarget(event.target),
    });
  }
  document.addEventListener("keydown", observe, true);
  document.addEventListener("focusin", observe, true);
  return async () => {
    document.removeEventListener("keydown", observe, true);
    document.removeEventListener("focusin", observe, true);
    events.push({
      event: "end",
      target: describeTarget(document.activeElement ?? document.body),
    });
    await commands.recordKeyboard(events);
  };
});
