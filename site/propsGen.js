const { writeFileSync } = require("node:fs");
const path = require("node:path");
const propParser = require("../scripts/propParser.cjs");

const componentPackages = [
  "lab",
  "core",
  "date-components",
  "icons",
  "countries",
  "ag-grid-theme",
  "react-resizable-panel-theme",
  "embla-carousel",
]; // Adding more packages here will generate additional prop files

console.log("Generating props in packages:", componentPackages);

for (const pkg of componentPackages) {
  const entry = path.join(__dirname, "..", "packages", pkg, "src", "index.ts");
  const output = path.join(__dirname, "src", "props", `${pkg}-props.json`);
  writeFileSync(output, JSON.stringify(propParser.parse(entry), null, 2));
  console.log(`${pkg}-props.json successfully generated`);
}
