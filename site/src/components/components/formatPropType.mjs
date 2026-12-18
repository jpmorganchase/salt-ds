// Shared by PropsTable and the docs generated for coding agents
// (tooling/agent-docs), so both show the same types.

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

/**
 * Docgen quotes string literals, so the string "undefined" is still an option.
 * @param {{ name: string, value?: unknown }} type
 */
export function getEnumOptionCount(type) {
  if (type.name !== "enum" || !Array.isArray(type.value)) return 0;
  return type.value.filter((item) => item.value !== "undefined").length;
}

// Docgen flattens union props. A prop required by one variant can still
// be optional for another, as in MenuGroup.selected.
export function requiredLabel(required, description) {
  if (!required) return "No";
  return /(?:^|\.\s+)Required (?:when|if)\b/.test(description)
    ? "Conditional"
    : "Yes";
}
