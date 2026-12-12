const regExp = /[.*+?^${}()|[\]\\]/g;

/**
 * @deprecated Use [`RegExp.escape()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/escape) instead.
 */
export function escapeRegExp(string: string): string {
  return string.replace(regExp, "\\$&");
}
