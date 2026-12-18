import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, expect, it } from "vitest";
import { convertMdx, stringifyMarkdown } from "../mdx.mjs";
import { createPropsProvider } from "../props.mjs";

const roots = [];
afterEach(async () => {
  await Promise.all(
    roots.splice(0).map((root) => rm(root, { recursive: true, force: true })),
  );
});

it("resolves inherited props from another package's source before a build", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "salt-agent-props-"));
  roots.push(root);
  const files = {
    "scripts/tsconfig.props.json": JSON.stringify({
      extends: "../tsconfig.json",
      compilerOptions: { exactOptionalPropertyTypes: true },
    }),
    "tsconfig.json": JSON.stringify({
      include: ["packages"],
      compilerOptions: {
        strict: true,
        jsx: "react-jsx",
        module: "ESNext",
        moduleResolution: "Bundler",
        paths: { "@salt-ds/base": ["./packages/base/src/index.ts"] },
      },
    }),
    "packages/base/src/index.ts": `export interface BaseProps {
      /** The visual emphasis. */
      tone?: "quiet" | "loud";
    }`,
    "packages/controls/src/index.ts": 'export { Control } from "./Control";',
    "packages/controls/src/Control.tsx": `import type { BaseProps } from "@salt-ds/base";
    import type { ComponentPropsWithoutRef } from "react";
    export interface ControlProps extends BaseProps, Pick<ComponentPropsWithoutRef<"button">, "className" | "onClick"> {
      /** Number of items. */
      count: number;
      resolve?: () => string | undefined;
    }
    export function Control({ tone, count }: ControlProps) {
      return <div data-tone={tone}>{count}</div>;
    }`,
  };
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(root, name);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  await symlink(
    fileURLToPath(new URL("../../../../node_modules", import.meta.url)),
    path.join(root, "node_modules"),
    "junction",
  );

  const provider = createPropsProvider({
    packagesDir: path.join(root, "packages"),
  });
  const { props } = provider.get("controls", "Control");
  expect(props.tone).toMatchObject({
    required: false,
    description: "The visual emphasis.",
    type: { name: "enum", value: [{ value: '"quiet"' }, { value: '"loud"' }] },
  });
  expect(props.resolve).toMatchObject({
    required: false,
    type: { name: "() => string | undefined" },
  });
  expect(props.count).toMatchObject({
    required: true,
    type: { name: "number" },
  });

  const markdown = stringifyMarkdown({
    type: "root",
    children: await convertMdx(
      '<PropsTable packageName="controls" componentName="Control" />',
      { props: provider },
    ),
  });
  expect(markdown).toContain("It also accepts `className` and `onClick`");
  expect(markdown).not.toContain("`<button>` attributes");
});
