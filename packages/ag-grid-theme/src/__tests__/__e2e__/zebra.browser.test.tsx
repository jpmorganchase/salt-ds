import { expect, it, onTestFinished } from "vitest";
import rowCss from "../../css/parts/ag-row.css";

it("uses the nearest grid's zebra setting for both AG Grid row backgrounds", () => {
  const stylesheet = document.createElement("style");
  stylesheet.textContent = rowCss;
  document.head.append(stylesheet);
  onTestFinished(() => stylesheet.remove());

  const zebra = "ag-theme-salt-variant-zebra";
  const outer = document.createElement("div");
  outer.className = `ag-theme-salt-light ${zebra}`;
  outer.style.setProperty("--salt-container-secondary-background", "silver");
  document.body.append(outer);
  onTestFinished(() => outer.remove());

  const middle = document.createElement("div");
  middle.className = "ag-theme-salt-light";
  middle.style.setProperty("--ag-background-color", "white");
  middle.style.setProperty("--ag-data-background-color", "ivory");
  outer.append(middle);

  const inner = document.createElement("div");
  inner.className = `ag-theme-salt-light ${zebra}`;
  middle.append(inner);

  function backgrounds(grid: HTMLElement) {
    // AG Grid 36 collects the outer zebra class even for the plain middle grid.
    const styledRoot = document.createElement("div");
    styledRoot.className = `ag-styled-root ag-theme-salt-light ${zebra}`;
    grid.append(styledRoot);
    const row = document.createElement("div");
    row.className = "ag-row-even";
    styledRoot.append(row);
    const style = getComputedStyle(row);
    return [
      style.getPropertyValue("--ag-background-color").trim(),
      style.getPropertyValue("--ag-data-background-color").trim(),
    ];
  }

  expect(backgrounds(outer)).toEqual(["silver", "silver"]);
  expect(backgrounds(middle)).toEqual(["white", "ivory"]);
  expect(backgrounds(inner)).toEqual(["silver", "silver"]);
});
