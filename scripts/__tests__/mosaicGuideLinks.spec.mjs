import { access, readFile } from "node:fs/promises";
import { toMarkdown } from "@jpmorganchase/mosaic-plugins/utils/toMarkdown";
import mdx from "@jpmorganchase/mosaic-serialisers/mdx";
import { expect, it } from "vitest";
import components from "../../site/src/mosaic-plugins/markdownComponents.mjs";

const docs = new URL("../../site/docs/", import.meta.url);
const route = "/salt/getting-started/index";

it("exports each Get started card as a link to its guide in Markdown", async () => {
  const file = new URL("getting-started/index.mdx", docs);
  const page = await mdx.deserialise(file.pathname, await readFile(file));
  const markdown = await toMarkdown({ ...page, route }, { components });

  expect(page.data.links.length).toBeGreaterThan(0);
  expect(markdown.split("\n")).toEqual(
    page.data.links.map(
      ({ title, href, description }) =>
        `- [${title}](${href}) — ${description}`,
    ),
  );
  for (const { href } of page.data.links) {
    expect(href).toMatch(/^\/salt\/getting-started\//);
    await access(new URL(`${href.slice("/salt/".length)}.mdx`, docs));
  }
});

it("retains the children of other QuickLinks grids", async () => {
  const content = `<QuickLinks>
  <QuickLink title="Help" href="/help" action="Learn more">
    Get help with Salt.
  </QuickLink>
</QuickLinks>`;
  expect(await toMarkdown({ route, content }, { components })).toBe(
    "Get help with Salt.",
  );
});
