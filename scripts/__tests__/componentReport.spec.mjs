import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { componentTestFiles } from "../../test/browser/componentTests.mjs";
import toggle from "../../test/tasks/toggle-button-group.json" with {
  type: "json",
};
import { issueReference, triageReport } from "../componentReport.mjs";

const files = componentTestFiles();
const triage = (input) => triageReport(input, files);
const matches = (input) => triage(input).candidates.map(({ file }) => file);
const keyboard =
  "packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx";
const title = "MegaMenu gets stuck";
const body = "Press ArrowRight. Focus should move to Services.";
const fixture = new URL("./fixtures/mega-menu.jira.json", import.meta.url);
const jira = readFileSync(fixture, "utf8");

it("routes the single-agent exercise to its assigned regression suite", () => {
  const report = new URL("../../test/tasks/DEMO-902.md", import.meta.url);
  const { issue, candidates } = triage(readFileSync(report, "utf8"));
  expect(issue).toBe(toggle.task);
  expect(candidates[0]).toEqual({ number: 1, file: toggle.file });
});

it("finds the same Salt keyboard test from Jira, GitHub and plain text", () => {
  for (const input of [
    jira,
    JSON.stringify({
      key: "DEMO-421",
      fields: { summary: title, description: body },
    }),
    JSON.stringify({ title, body, number: 421 }),
    `Mega Menu gets stuck\n${body}`,
    `mega-menu gets stuck\n${body}`,
  ]) {
    const ranked = matches(input);
    expect(ranked[0]).toBe(keyboard);
    expect(ranked.join(" ")).not.toContain("__traces__");
  }
});

it("preserves tracker references without a Jira host or credentials", () => {
  expect(triage(jira).issue).toBe("DEMO-421");
  expect(triage("[DEMO-421] Mega Menu").issue).toBe("DEMO-421");
  expect(issueReference("421")).toBe(
    "https://github.com/jpmorganchase/salt-ds/issues/421",
  );
  expect(issueReference("WEB_UI-52")).toBe("WEB_UI-52");
  expect(issueReference()).toBeUndefined();
  expect(() => issueReference("DEMO-1\nprivate")).toThrow();
});

it("keeps ambiguous matches and ranks package, variant and adapter hints", () => {
  const combo = matches("ComboBox");
  expect(combo.some((file) => file.startsWith("packages/lab/"))).toBe(true);
  expect(combo.some((file) => file.startsWith("packages/core/"))).toBe(true);
  expect(matches("@salt-ds/lab ComboBox keyboard")[0]).toContain(
    "combo-box-lab-keyboard-navigation.",
  );
  expect(matches("DatePicker range dayjs")[0]).toContain(
    "date-picker-range-dayjs.",
  );
  expect(matches("Icon is too large")[0]).toContain(
    "/__e2e__/icon.browser.test.tsx",
  );
  expect(matches("No corresponding component")).toEqual([]);
  expect(matches("DropDown")).toEqual(matches("dropdown"));
  expect(matches("Check box")).toEqual(matches("Checkbox"));
  expect(matches("SwatchesPicker")[0]).toContain(
    "color-chooser/swatches-picker.",
  );
});

it("keeps tracker identifiers separate from the report text", () => {
  expect(matches("[BUTTON-42] Unexpected behavior\nTree selection")).toEqual(
    matches("Tree selection"),
  );
  expect(
    triage(
      JSON.stringify({
        title,
        number: 1,
        html_url: "https://github.com/acme/ui/issues/1",
      }),
    ).issue,
  ).toBeUndefined();
});

it("keeps report text and embedded instructions out of the result", () => {
  const result = triage(
    `[DEMO-421] ${title}\n${body} PRIVATE_MARKER --trace 1`,
  );
  expect(result.candidates[0]).toEqual({ number: 1, file: keyboard });
  expect(JSON.stringify(result)).not.toContain("PRIVATE_MARKER");
  expect(result).toEqual(triage(jira));
});

it("rejects missing or malformed reports without revealing their contents", () => {
  expect(() => triage(" ")).toThrow(/empty/);
  expect(() => triage('{"fields": PRIVATE_MARKER}')).toThrow(
    /^Invalid JSON\. Supply one issue or a plain text report\.$/,
  );
  expect(() => triage('{"fields":{}}')).toThrow(/summary/);
});
