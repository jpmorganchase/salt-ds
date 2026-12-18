/**
 * Used by both the SVG generator and the browser. A Figma name such as
 * "help-circle" describes HelpCircleIcon and HelpCircleSolidIcon.
 *
 * @param {string[]} names
 * @param {string[]} deprecatedNames
 * @param {{iconName: string, synonym: string[], category: string}[]} rows
 */
export function iconMetadata(names, deprecatedNames, rows) {
  const namesByKey = new Map(names.map((name) => [name.toLowerCase(), name]));
  /** @type {Map<string, (typeof rows)[number]>} */
  const metadata = new Map();
  const errors = [];

  for (const name of deprecatedNames) {
    if (!names.includes(name)) {
      errors.push(`Unknown deprecated icon: ${name}`);
    }
    if (metadata.has(name)) {
      errors.push(`Duplicate deprecation: ${name}`);
    }
    metadata.set(name, { iconName: name, synonym: [], category: "deprecated" });
  }

  for (const row of rows) {
    const key = row.iconName.replaceAll("-", "").toLowerCase();
    const variants = [
      namesByKey.get(`${key}icon`),
      namesByKey.get(`${key}solidicon`),
    ];
    if (!variants.some(Boolean)) {
      errors.push(`No icon matches ${row.iconName}`);
    }
    if (
      !row.category?.trim() ||
      row.category.trim().toLowerCase() === "deprecated" ||
      !Array.isArray(row.synonym) ||
      !row.synonym.every((term) => typeof term === "string")
    ) {
      errors.push(
        `Expected an active category and synonym array of strings for ${row.iconName}`,
      );
    }
    for (const name of variants) {
      if (!name) continue;
      if (metadata.has(name)) {
        errors.push(
          `${deprecatedNames.includes(name) ? "Deprecated icon" : "Duplicate entry"}: ${row.iconName} (${name})`,
        );
      } else {
        metadata.set(name, row);
      }
    }
  }

  for (const name of names) {
    if (!metadata.has(name)) errors.push(`Missing entry for ${name}`);
  }
  if (errors.length) {
    throw new Error(
      [
        "Invalid icon metadata in salt-icon-synonym.json or DEPRECATED_ICONS:",
        ...errors,
      ].join("\n"),
    );
  }
  return Object.fromEntries(metadata);
}
