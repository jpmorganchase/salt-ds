import { iconMetadata } from "../../../site/src/components/icon-preview/iconMetadata.mjs";

export function validateIconSynonyms(
  componentNames,
  deprecatedIcons,
  iconSynonyms,
) {
  const names = new Set(componentNames);
  const deprecatedNames = new Set(
    deprecatedIcons.map(({ componentName }) => componentName),
  );
  for (const {
    componentName,
    replacement,
    since,
    siteOnly,
  } of deprecatedIcons) {
    if (siteOnly) continue;
    if (!since || !names.has(replacement) || deprecatedNames.has(replacement)) {
      throw new Error(
        `Expected a version and active replacement for ${componentName}Icon`,
      );
    }
  }

  const siteNames = deprecatedIcons.map(
    ({ componentName }) => `${componentName}Icon`,
  );
  iconMetadata(
    componentNames.map((name) => `${name}Icon`),
    siteNames,
    iconSynonyms,
  );
  return siteNames;
}
