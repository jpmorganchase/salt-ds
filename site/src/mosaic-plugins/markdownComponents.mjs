import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  formatPropType,
  requiredLabel,
} from "../components/components/formatPropType.mjs";

const sourceRoot = new URL("../", import.meta.url);
const repositoryExamples =
  "https://github.com/jpmorganchase/salt-ds/tree/main/site/src/examples";

function nameAttribute(attributes, name, fallback) {
  const value = attributes[name] ?? fallback;
  if (typeof value !== "string" || !/^[\w-]+$/.test(value)) {
    throw new Error(`Expected a literal ${name} for Markdown conversion`);
  }
  return value;
}

function codeBlock(source, language) {
  const backticks = source.match(/`+/g) ?? [];
  const fence = "`".repeat(
    Math.max(3, ...backticks.map((run) => run.length + 1)),
  );
  return `${fence}${language}\n${source.trimEnd()}\n${fence}`;
}

function tableCell(value) {
  return String(value ?? "")
    .replaceAll("\\", "\\\\")
    .replaceAll("|", "\\|")
    .replace(/\r?\n/g, "<br />");
}

function inlineCode(value) {
  const text = String(value);
  const backticks = text.match(/`+/g) ?? [];
  const fence = "`".repeat(
    Math.max(1, ...backticks.map((run) => run.length + 1)),
  );
  const escaped = text.replaceAll("|", "\\|").replace(/\r?\n/g, " ");
  return `${fence} ${escaped} ${fence}`;
}

/** Convert the same sources used by Salt's guide cards, examples, props and tokens. */
export function createMarkdownComponents({
  examplesDir = fileURLToPath(new URL("examples/", sourceRoot)),
  propsDir = fileURLToPath(new URL("props/", sourceRoot)),
  tokensDir = fileURLToPath(new URL("components/css-display/", sourceRoot)),
} = {}) {
  const generatedFiles = new Map();

  async function loadJson(filename) {
    const { mtimeMs, size } = await stat(filename);
    const previous = generatedFiles.get(filename);
    if (previous?.mtimeMs === mtimeMs && previous.size === size) {
      return previous.data;
    }
    const data = JSON.parse(await readFile(filename, "utf8"));
    generatedFiles.set(filename, { mtimeMs, size, data });
    return data;
  }

  return {
    QuickLinks({ attributes }, page) {
      // Read the same frontmatter as the grid without executing MDX expressions.
      if (attributes.links?.expression?.trim() !== "meta.data.links") return;
      return page.data.links
        .map(
          ({ title, href, description }) =>
            `- [${title}](${href}) — ${description}`,
        )
        .join("\n");
    },

    async LivePreview({ attributes }) {
      const component = nameAttribute(attributes, "componentName");
      const example = nameAttribute(attributes, "exampleName");
      const source = await readFile(
        path.join(examplesDir, component, `${example}.tsx`),
        "utf8",
      );
      return [
        codeBlock(source, "tsx"),
        `[Example source and supporting files](${repositoryExamples}/${component})`,
      ].join("\n\n");
    },

    async TokenTableWithControls({ attributes }) {
      // MDX passes the array as source text. Read only literal token names,
      // allowing the trailing comma used in multiline tables.
      const source = attributes.tokens?.expression?.trim();
      const names = source && JSON.parse(source.replace(/,\s*\]$/, "]"));
      if (
        !Array.isArray(names) ||
        !names.every(
          (name) => typeof name === "string" && /^--salt-[\w-]+$/.test(name),
        )
      ) {
        throw new Error("Expected a literal array of Salt token names");
      }

      const [characteristics, foundations] = await Promise.all([
        loadJson(path.join(tokensDir, "cssCharacteristics-next.json")),
        loadJson(path.join(tokensDir, "cssFoundations-next.json")),
      ]);
      const rows = names.flatMap((name) => {
        const value = characteristics[name] ?? foundations[name];
        return value === undefined
          ? []
          : [`| ${inlineCode(name)} | ${inlineCode(value)} |`];
      });
      if (!rows.length) return null;
      return ["| Token | J.P. Morgan theme |", "| --- | --- |", ...rows].join(
        "\n",
      );
    },

    async PropsTable({ attributes }) {
      const packageName = nameAttribute(attributes, "packageName", "core");
      const componentName = nameAttribute(attributes, "componentName");
      const components = await loadJson(
        path.join(propsDir, `${packageName}-props.json`),
      );
      const component = components.find(
        ({ displayName }) => displayName === componentName,
      );
      if (!component) {
        throw new Error(
          `No generated props for ${packageName}/${componentName}; run gen:props before generating Markdown`,
        );
      }
      return [
        "| Name | Type | Required | Description | Default |",
        "| --- | --- | --- | --- | --- |",
        ...Object.values(component.props).map(
          ({ name, type, required, description, defaultValue }) =>
            `| ${inlineCode(name)} | ${inlineCode(formatPropType(type))} | ${requiredLabel(required, description)} | ${tableCell(description)} | ${defaultValue ? inlineCode(defaultValue.value) : "—"} |`,
        ),
      ].join("\n");
    },
  };
}

export default createMarkdownComponents();
