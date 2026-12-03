const regExp = /[.*+?^${}()|[\]\\]/g;

/**
 * @deprecated since 1.0.0-alpha.110. Use [`RegExp.escape()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) instead.
 */
export function escapeRegExp(string: string): string {
  return string.replace(regExp, "\\$&");
}
