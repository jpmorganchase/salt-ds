const path = require("node:path");
const docgen = require("react-docgen-typescript");

// Resolve Salt imports from source even when no packages have been built.
// Use exactOptionalPropertyTypes to distinguish optional props from explicit
// unions. Docgen's shouldRemoveUndefinedFromOptional also strips callback returns.
module.exports = docgen.withCustomConfig(
  path.join(__dirname, "tsconfig.props.json"),
  {
    propFilter: (prop) =>
      !/@types[\\/]react[\\/]/.test(prop.parent?.fileName || ""),
    shouldExtractLiteralValuesFromEnum: true,
  },
);
