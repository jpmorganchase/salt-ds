import { readFileSync } from "node:fs";
import { componentTestFiles } from "../test/browser/componentTests.mjs";
import { triageReport } from "./componentReport.mjs";

const [source, option, rank, pattern, ...extra] = process.argv.slice(2);
if (
  !source ||
  (option !== undefined &&
    (option !== "--trace" || !/^[1-9]\d*$/.test(rank))) ||
  extra.length
) {
  throw new Error(
    "Usage: node scripts/triageComponent.mjs <report file | -> [--trace <candidate number> [test name pattern]]",
  );
}

const report = triageReport(
  readFileSync(source === "-" ? 0 : source, "utf8"),
  componentTestFiles(),
);
if (option === "--trace") {
  const selected = report.candidates[Number(rank) - 1];
  if (!selected)
    throw new Error(
      "No such candidate. Run without --trace to list matching tests.",
    );
  // Discovery needs only Node.js. No report text becomes a pattern or command.
  const { captureTrace } = await import("./browserTrace.mjs");
  await captureTrace(selected.file, pattern, report.issue);
} else {
  console.log(JSON.stringify(report, null, 2));
}
