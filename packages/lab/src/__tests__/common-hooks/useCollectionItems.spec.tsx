import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import type { CollectionHookProps } from "../../common-hooks/collectionTypes";
import { useCollectionItems } from "../../common-hooks/useCollectionItems";
import { ListItemGroup } from "../../list/ListItemGroup";

type Entry = { name: string; childNodes?: Entry[] };

function FilteredList(props: CollectionHookProps<Entry>) {
  const { data, itemById } = useCollectionItems(props);
  return (
    <ul>
      {data.map(({ id, label, value }) => {
        expect(itemById(id)).toBe(value);
        return (
          <li key={id} id={id}>
            {label}
          </li>
        );
      })}
    </ul>
  );
}

it("filters nested source items by their formatter and generates IDs", () => {
  const html = renderToStaticMarkup(
    <FilteredList
      id="list"
      source={[
        { name: "Fruit", childNodes: [{ name: "Apple" }, { name: "Pear" }] },
      ]}
      options={{
        defaultExpanded: true,
        filterPattern: "app",
        itemToString: (item) => item.name.toUpperCase(),
      }}
    />,
  );
  expect(html).toBe('<ul><li id="list-item-0.0">APPLE</li></ul>');
});

it("filters nested JSX children by their labels without calling a data formatter", () => {
  const itemToString = vi.fn((item: Entry) => item.name);
  const html = renderToStaticMarkup(
    <FilteredList
      id="list"
      options={{ defaultExpanded: true, filterPattern: "pear", itemToString }}
    >
      <ListItemGroup label="Fruit">
        <span>Apple</span>
        <span>Pear</span>
      </ListItemGroup>
    </FilteredList>,
  );
  expect(itemToString).not.toHaveBeenCalled();
  expect(html).toBe('<ul><li id="list-item-0.1">Pear</li></ul>');
});
