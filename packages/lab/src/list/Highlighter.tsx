import { makePrefixer } from "@salt-ds/core";
import { useComponentCssInjection } from "@salt-ds/styles";
import { useWindow } from "@salt-ds/window";
import type { ReactElement } from "react";
import { escapeRegExp } from "../utils";

import highligherCss from "./Highlighter.css";

const withBaseName = makePrefixer("saltHighlighter");

/**
 * @deprecated Use `ListBox` from `@salt-ds/core` instead.
 */
export interface HighlighterProps {
  matchPattern?: RegExp | string;
  text?: string;
}

/**
 * @deprecated Use `ListBox` from `@salt-ds/core` instead.
 */
export const Highlighter = (
  props: HighlighterProps,
): ReactElement<HighlighterProps> => {
  const { matchPattern, text = "" } = props;
  const targetWindow = useWindow();
  useComponentCssInjection({
    testId: "salt-hightligher",
    css: highligherCss,
    window: targetWindow,
  });
  if (matchPattern === undefined || matchPattern === "") {
    return <>{text}</>;
  }

  // Highlight whole matches. Splitting by a capturing expression also
  // returns its subgroups, including undefined for unmatched alternatives.
  const pattern =
    typeof matchPattern === "string"
      ? new RegExp(escapeRegExp(matchPattern), "gi")
      : new RegExp(
          matchPattern.source,
          matchPattern.global ? matchPattern.flags : matchPattern.flags + "g",
        );
  const parts = [];
  let cursor = 0;
  for (const match of text.matchAll(pattern)) {
    const [value] = match;
    if (!value) continue;
    parts.push(text.slice(cursor, match.index));
    parts.push(
      <strong className={withBaseName("highlight")} key={match.index}>
        {value}
      </strong>,
    );
    cursor = match.index + value.length;
  }
  return (
    <span>
      {parts}
      {text.slice(cursor)}
    </span>
  );
};
