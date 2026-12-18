import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { toMarkdown } from "@jpmorganchase/mosaic-plugins/utils/toMarkdown";
import { afterEach, describe, expect, it } from "vitest";
import {
  formatPropType,
  getEnumOptionCount,
} from "../../site/src/components/components/formatPropType.mjs";
import { getMarkdownRoute } from "../../site/src/lib/markdownRoutes";
import { createMarkdownComponents } from "../../site/src/mosaic-plugins/markdownComponents.mjs";
import propParser from "../propParser.cjs";

const temporaryDirs = [];

async function fixture() {
  const directory = await mkdtemp(path.join(os.tmpdir(), "salt-markdown-"));
  temporaryDirs.push(directory);
  const examplesDir = path.join(directory, "examples");
  const propsDir = path.join(directory, "props");
  await mkdir(path.join(examplesDir, "button"), { recursive: true });
  await mkdir(propsDir);
  return {
    examplesDir,
    propsDir,
    components: createMarkdownComponents({ examplesDir, propsDir }),
  };
}

afterEach(async () => {
  await Promise.all(
    temporaryDirs
      .splice(0)
      .map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("Prop table options", () => {
  it("counts literal choices without removing undefined from the type", () => {
    const choices = Array.from({ length: 12 }, (_, i) => `"option-${i}"`);
    const type = {
      name: "enum",
      value: ["undefined", ...choices].map((value) => ({ value })),
    };
    expect(getEnumOptionCount(type)).toBe(12);
    expect(formatPropType(type)).toBe(`undefined | ${choices.join(" | ")}`);

    type.value.push({ value: '"undefined"' });
    expect(getEnumOptionCount(type)).toBe(13);
  });
});

describe("Mosaic Markdown exports", () => {
  it("keeps keyboard shortcuts with their instructions in reading order", async () => {
    const markdown = await toMarkdown(
      {
        route: "/salt/components/toggle-button/accessibility",
        content: `<KeyboardControls>
<KeyboardControl keyOrCombos="Shift + Tab">

Move to the previous control.

</KeyboardControl>
<KeyboardControl keyOrCombos="Space / Enter">

- Toggle the **focused** button.
- Keep focus on the button.

</KeyboardControl>
<KeyboardControl keyOrCombos="*">

Expand all siblings.

</KeyboardControl>
</KeyboardControls>`,
      },
      { components: createMarkdownComponents() },
    );

    expect(markdown).toBe(
      [
        "` Shift + Tab `",
        "Move to the previous control.",
        "` Space / Enter `",
        "- Toggle the **focused** button.\n- Keep focus on the button.",
        "` * `",
        "Expand all siblings.",
      ].join("\n\n"),
    );
  });

  it("preserves instructions without evaluating dynamic key labels", async () => {
    const markdown = await toMarkdown(
      {
        route: "/salt/components/button/accessibility",
        content:
          "<KeyboardControl keyOrCombos={getKeys()}>Activate the button.</KeyboardControl>",
      },
      { components: createMarkdownComponents() },
    );
    expect(markdown).toBe("Activate the button.");
  });

  it("includes the example's actual source and a link to supporting files", async () => {
    const { examplesDir, components } = await fixture();
    const source =
      'import { Button } from "@salt-ds/core";\nexport const Default = () => <Button>Save</Button>;\n';
    await writeFile(path.join(examplesDir, "button", "Default.tsx"), source);

    const markdown = await components.LivePreview({
      attributes: { componentName: "button", exampleName: "Default" },
    });
    expect(markdown).toContain(`\`\`\`tsx\n${source}\`\`\``);
    expect(markdown).toContain(
      "https://github.com/jpmorganchase/salt-ds/tree/main/site/src/examples/button",
    );
  });

  it("keeps example backticks inside the code fence", async () => {
    const { examplesDir, components } = await fixture();
    await writeFile(
      path.join(examplesDir, "button", "Default.tsx"),
      'const markdown = "```tsx";',
    );
    const markdown = await components.LivePreview({
      attributes: { componentName: "button", exampleName: "Default" },
    });
    expect(markdown).toContain('````tsx\nconst markdown = "```tsx";\n````');
  });

  it("renders generated prop metadata without breaking Markdown tables", async () => {
    const { propsDir, components } = await fixture();
    const props = [
      {
        displayName: "Button",
        props: {
          sentiment: {
            name: "sentiment",
            type: {
              name: "enum",
              raw: "ButtonSentiment",
              value: [{ value: '"neutral"' }, { value: '"accented"' }],
            },
            required: false,
          },
          selected: {
            name: "selected",
            type: { name: "string[]" },
            required: true,
            description: "Selected values. Required when selection is enabled.",
          },
          appearance: {
            name: "appearance",
            type: { name: '"solid" | "bordered"' },
            required: true,
            description: "First line\nSecond line with | a pipe",
            defaultValue: { value: '"solid"' },
          },
        },
      },
    ];
    await writeFile(
      path.join(propsDir, "core-props.json"),
      JSON.stringify(props),
    );
    const markdown = await components.PropsTable({
      attributes: { componentName: "Button" },
    });
    expect(markdown).toContain(
      '| ` appearance ` | ` "solid" \\| "bordered" ` | Yes |',
    );
    expect(markdown).toContain(
      '| ` sentiment ` | ` "neutral" \\| "accented" ` | No |',
    );
    expect(markdown).toContain("| ` selected ` | ` string[] ` | Conditional |");
    expect(markdown).toContain("First line<br />Second line with \\| a pipe");
    expect(markdown).toContain('` "solid" `');

    props[0].props.appearance.description = "Updated API description";
    await writeFile(
      path.join(propsDir, "core-props.json"),
      JSON.stringify(props),
    );
    expect(
      await components.PropsTable({ attributes: { componentName: "Button" } }),
    ).toContain("Updated API description");
  });

  it("keeps explicit undefined unions and every allowed value in generated props", async () => {
    const { propsDir, components } = await fixture();
    const file = path.join(propsDir, "Calendar.tsx");
    const options = Array.from({ length: 13 }, (_, i) => `"option-${i}"`);
    await writeFile(
      file,
      `type Variant = ${options.join(" | ")};
interface CalendarProps {
  variant?: Variant;
  isDayUnselectable?: (date: string) => string | false | undefined;
  onChange?: (date: string | undefined) => void;
  selection: "single" | "range" | undefined;
}
export function Calendar(props: CalendarProps) { return null; }
`,
    );
    const docs = propParser.parse(file);
    await writeFile(
      path.join(propsDir, "core-props.json"),
      JSON.stringify(docs),
    );
    const markdown = await components.PropsTable({
      attributes: { componentName: "Calendar" },
    });
    expect(markdown).toContain(
      `| \` variant \` | \` ${options.join(" \\| ")} \` | No |`,
    );
    expect(markdown).toContain(
      "| ` isDayUnselectable ` | ` (date: string) => string \\| false \\| undefined ` | No |",
    );
    expect(markdown).toContain(
      "| ` onChange ` | ` (date: string \\| undefined) => void ` | No |",
    );
    expect(docs[0].props.selection.required).toBe(true);
    expect(getEnumOptionCount(docs[0].props.selection.type)).toBe(2);
    expect(docs[0].props.selection.type.value).toContainEqual({
      value: "undefined",
    });
  });

  it("reports absent generated API data instead of silently dropping it", async () => {
    const { propsDir, components } = await fixture();
    await writeFile(path.join(propsDir, "core-props.json"), "[]");
    await expect(
      components.PropsTable({ attributes: { componentName: "Button" } }),
    ).rejects.toThrow("No generated props for core/Button");
  });

  it("requires literal names within the example and props directories", async () => {
    const { components } = await fixture();
    await expect(
      components.LivePreview({
        attributes: { componentName: "../private", exampleName: "Default" },
      }),
    ).rejects.toThrow("Expected a literal componentName");
    await expect(
      components.PropsTable({
        attributes: { componentName: { expression: "getName()" } },
      }),
    ).rejects.toThrow("Expected a literal componentName");
  });
});

describe("Markdown URL handling", () => {
  it("serves explicit Markdown paths, the indexes and legacy documentation aliases", () => {
    expect(getMarkdownRoute("/llms.txt")).toBe("/llms.txt");
    expect(getMarkdownRoute("/llms-full.txt")).toBe("/llms-full.txt");
    expect(getMarkdownRoute("/salt/components/button/examples.md")).toBe(
      "/salt/components/button/examples",
    );
    expect(getMarkdownRoute("/components/button/examples.md")).toBe(
      "/salt/components/button/examples",
    );
    expect(getMarkdownRoute("/getting-started.md")).toBe(
      "/salt/getting-started",
    );
  });

  it("leaves ordinary documentation and asset URLs unchanged", () => {
    expect(getMarkdownRoute("/components/button")).toBeUndefined();
    expect(getMarkdownRoute("/salt")).toBeUndefined();
    expect(getMarkdownRoute("/salt/index")).toBeUndefined();
    expect(getMarkdownRoute("/search-records.json")).toBeUndefined();
  });
});
