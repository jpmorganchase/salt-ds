import { describe, expect, it } from "vitest";
import { iconMetadata } from "../../../../site/src/components/icon-preview/iconMetadata.mjs";
import { validateIconSynonyms } from "../validateIconSynonyms.mjs";

const entry = (iconName: string) => ({
  iconName,
  synonym: ["support"],
  category: "actions",
});

describe("iconMetadata", () => {
  it("shares an active row and limits deprecated icons to component-name search", () => {
    const row = entry("help-circle");
    expect(
      iconMetadata(
        ["HelpCircleIcon", "HelpCircleSolidIcon", "HelpIcon"],
        ["HelpIcon"],
        [row],
      ),
    ).toEqual({
      HelpCircleIcon: row,
      HelpCircleSolidIcon: row,
      HelpIcon: { iconName: "HelpIcon", synonym: [], category: "deprecated" },
    });
  });

  it("reports all deprecated entries together", () => {
    const names = ["StepDefaultIcon", "StepActiveIcon"];
    expect(() =>
      iconMetadata(names, names, [entry("step-default"), entry("step-active")]),
    ).toThrow(
      /step-default \(StepDefaultIcon\).*step-active \(StepActiveIcon\)/s,
    );
  });

  it.each([
    { ...entry("step-active"), synonym: [] },
    { ...entry("step-active"), category: "deprecated" },
    entry("STEP-ACTIVE"),
  ])("rejects a deprecated entry %j", (row) => {
    expect(() =>
      iconMetadata(["StepActiveIcon"], ["StepActiveIcon"], [row]),
    ).toThrow(/Deprecated icon: .*\(StepActiveIcon\)/);
  });

  it.each(["help", "help-solid"])(
    "rejects %s when its solid variant is deprecated",
    (iconName) => {
      expect(() =>
        iconMetadata(
          ["HelpIcon", "HelpSolidIcon"],
          ["HelpSolidIcon"],
          [entry(iconName)],
        ),
      ).toThrow(`Deprecated icon: ${iconName} (HelpSolidIcon)`);
    },
  );

  it("rejects a non-string search term even after valid synonyms", () => {
    const synonym = JSON.parse('["support",null]');
    expect(() =>
      iconMetadata(["HelpIcon"], [], [{ ...entry("help"), synonym }]),
    ).toThrow(/array of strings for help/);
  });

  it("rejects a missing active entry instead of inferring deprecation", () => {
    expect(() => iconMetadata(["HelpIcon"], [], [])).toThrow(
      "Missing entry for HelpIcon",
    );
  });

  it("rejects unknown names, including regex patterns", () => {
    expect(() => iconMetadata(["HelpIcon"], [], [entry(".*")])).toThrow(
      "No icon matches .*",
    );
  });

  it("rejects overlapping outline and solid entries", () => {
    expect(() =>
      iconMetadata(
        ["HelpIcon", "HelpSolidIcon"],
        [],
        [entry("help"), entry("help-solid")],
      ),
    ).toThrow("Duplicate entry: help-solid (HelpSolidIcon)");
  });

  it("rejects a synonym row that declares a deprecation", () => {
    expect(() =>
      iconMetadata(
        ["HelpIcon"],
        [],
        [{ ...entry("help"), category: "deprecated" }],
      ),
    ).toThrow("Expected an active category");
  });

  it("rejects unknown deprecated names", () => {
    expect(() => iconMetadata([], ["RemovedIcon"], [])).toThrow(
      "Unknown deprecated icon: RemovedIcon",
    );
  });
});

describe("validateIconSynonyms", () => {
  it("includes versioned and historical site-only deprecations in the browser", () => {
    expect(
      validateIconSynonyms(
        ["List", "TextUnorderedList", "CloseSmall"],
        [
          {
            componentName: "List",
            replacement: "TextUnorderedList",
            since: "1.15.0",
          },
          { componentName: "CloseSmall", siteOnly: true },
        ],
        [entry("text-unordered-list")],
      ),
    ).toEqual(["ListIcon", "CloseSmallIcon"]);
  });

  it.each(["Missing", "List"])(
    "rejects an unavailable replacement %s",
    (replacement) => {
      expect(() =>
        validateIconSynonyms(
          ["List"],
          [{ componentName: "List", replacement, since: "1.15.0" }],
          [],
        ),
      ).toThrow("Expected a version and active replacement for ListIcon");
    },
  );
});
