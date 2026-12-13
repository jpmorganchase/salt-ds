import {
  Button,
  List,
  ListItem,
  ListItemActions,
  ListItemContent,
} from "@salt-ds/core";
import { List as LabList, VirtualizedList } from "@salt-ds/lab";
import { describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import { renderWithSalt } from "./render";

describe("Core and Lab lists", () => {
  it.each(["Core", "Lab"])(
    "keeps each list's layout when mounting %s first",
    async (first) => {
      const core = (
        <List aria-label="Reports" style={{ width: 240 }}>
          <ListItem>
            <ListItemContent>
              A long quarterly report title that wraps across multiple lines
            </ListItemContent>
            <ListItemActions>
              <Button>Download</Button>
            </ListItemActions>
          </ListItem>
        </List>
      );
      const lab = (
        <>
          <LabList aria-label="Accounts" source={["Checking"]} />
          <VirtualizedList
            aria-label="Regions"
            source={["West"]}
            height={120}
          />
        </>
      );
      await renderWithSalt(
        <>
          {first === "Core" ? core : lab}
          {first === "Core" ? lab : core}
        </>,
      );

      const row = page.getByRole("listitem");
      await expect
        .element(row)
        .toHaveStyle({ display: "grid", whiteSpace: "normal" });
      await expect
        .element(page.getByRole("list", { name: "Reports" }))
        .toHaveStyle({ borderTopWidth: "0px" });
      for (const name of ["Checking", "West"]) {
        await expect.element(page.getByRole("option", { name })).toHaveStyle({
          display: "flex",
          whiteSpace: "nowrap",
        });
      }
    },
  );
});
