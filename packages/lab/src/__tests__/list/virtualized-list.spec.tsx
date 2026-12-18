import { renderToString } from "react-dom/server";
import { expect, it } from "vitest";
import { VirtualizedList } from "../../list/VirtualizedList";

it("shows the empty message on the server only for an empty collection", () => {
  const render = (source: string[]) =>
    renderToString(<VirtualizedList source={source} showEmptyMessage />);

  expect(render(["A"])).not.toContain("No data to display");
  expect(render([])).toContain("No data to display");
});
