/**
 * Keep every literal in the union. TypeScript can truncate the raw type
 * or show only its alias, hiding the allowed values from readers.
 *
 * @param {{ name?: string, raw?: string, value?: unknown } | undefined} type
 * @returns {string}
 */
export function formatPropType(type) {
  if (type?.name !== "enum") return type?.name ?? "";
  if (Array.isArray(type.value) && type.value.length > 0) {
    return type.value.map((item) => String(item?.value)).join(" | ");
  }
  return type.raw ?? type.name;
}
