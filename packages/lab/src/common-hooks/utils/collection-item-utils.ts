import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
} from "react";

// TODO how do we configure these
import { ListItemGroup } from "../../list/ListItemGroup";
import { ListItemHeader } from "../../list/ListItemHeader";
import type {
  CollectionItem,
  CollectionItemInput,
  CollectionOptions,
} from "../collectionTypes";
import { itemToString as defaultItemToString } from "../itemToString";

type NonFocusableElement = ReactElement<{ focusable: false }>;
type DisablableElement = ReactElement<{ disabled: boolean }>;
type SelectableElement = ReactElement<{ selectable: boolean }>;

export const sourceItemHasProp = (
  item: unknown,
  propertyName: string,
): boolean => {
  return (
    item !== null &&
    typeof item === "object" &&
    Object.hasOwn(item, propertyName)
  );
};

export const isHeader = (item: unknown): boolean =>
  sourceItemHasProp(item, "header");

export const isGroupNode = (item: unknown): boolean =>
  sourceItemHasProp(item, "childNodes");

const childItemHasProp = (item: ReactElement, propertyName: string) => {
  return item && Object.hasOwn(item.props as object, propertyName);
};

export const isDisabled = (item: unknown): boolean => {
  if (isValidElement(item as DisablableElement)) {
    if (childItemHasProp(item as DisablableElement, "disabled")) {
      return (item as DisablableElement).props.disabled === true;
    }
  } else if (sourceItemHasProp(item, "disabled")) {
    return (item as { disabled: boolean }).disabled === true;
  }

  return false;
};

export const isFocusable = (item: unknown): boolean => {
  if (isValidElement(item as NonFocusableElement)) {
    if (childItemHasProp(item as NonFocusableElement, "focusable")) {
      return (item as NonFocusableElement).props.focusable;
    }
  }
  return true;
};

export const countChildItems = <Item>(
  item: CollectionItemInput<Item>,
  items: CollectionItemInput<Item>[],
  idx: number,
): number => {
  if (item.childNodes) {
    return item.childNodes.length;
  }
  if (item.header) {
    let i = idx + 1;
    let count = 0;
    while (i < items.length && !items[i].header) {
      count++;
      i++;
    }
    return count;
  }
  return 0;
};

export const getChildLabel = (
  element: ReactElement<{
    children?: ReactNode;
    label?: string;
    title?: string;
  }>,
): string | undefined => {
  if (typeof element.props.children === "string") {
    return element.props.children;
  }
  if (element.props.title) {
    return element.props.title;
  }
  if (element.props.label) {
    return element.props.label;
  }
};

export function collectionItemLabel<T>(
  { value, label }: CollectionItem<T>,
  itemToString: (item: T) => string,
) {
  if (value === null) return undefined;
  return isValidElement(value) ? label : itemToString(value);
}

const childIsHeader = (child: ReactElement) =>
  child.type === ListItemHeader || childItemHasProp(child, "data-header");

export const childIsGroup = (child: ReactElement): boolean =>
  child.type === ListItemGroup || childItemHasProp(child, "data-group");

const childIsSelectable = (child: ReactElement) => {
  if (childItemHasProp(child, "selectable")) {
    return (child as SelectableElement).props.selectable === true;
  }
  return !childIsGroup(child) && !childIsHeader(child);
};

export const getChildNodes = (
  element: ReactElement,
): CollectionItemInput<ReactElement>[] | undefined => {
  if (childIsGroup(element)) {
    const {
      props: { children },
    } = element as ReactElement<{ children?: ReactNode }>;
    if (typeof children !== "string") {
      return childItems(children);
    }
  }
};

const mapReactElementChildren = (
  children: ReactNode,
  fn: (el: ReactElement) => CollectionItemInput<ReactElement>,
): CollectionItemInput<ReactElement>[] => {
  const childElements: CollectionItemInput<ReactElement>[] = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child)) {
      childElements.push(fn(child));
    }
  });
  return childElements;
};

type ListItemElementProps = {
  children?: ReactNode;
  label?: string;
  title?: string;
  "data-id"?: string;
  disabled?: boolean;
  id?: string;
  "data-expanded"?: boolean;
  expanded?: boolean;
};

export const sourceItems = <T>(
  source?: ReadonlyArray<T>,
  options?: CollectionOptions<T>,
): CollectionItemInput<T>[] | undefined => {
  if (Array.isArray(source)) {
    if (source.length === 0 && options?.noChildrenLabel) {
      return [
        {
          label: options.noChildrenLabel,
          value: null,
        },
      ];
    }
    return source.map((item: T) => {
      const metadata = item !== null && typeof item === "object" ? item : {};
      const children =
        "childNodes" in metadata ? metadata.childNodes : undefined;
      if (children && !Array.isArray(children)) {
        throw Error("list-child-items expects source to be an array");
      }
      return {
        childNodes: Array.isArray(children)
          ? sourceItems<T>(children, options)
          : undefined,
        description:
          "description" in metadata && typeof metadata.description === "string"
            ? metadata.description
            : undefined,
        expanded:
          "expanded" in metadata && typeof metadata.expanded === "boolean"
            ? metadata.expanded
            : undefined,
        value: item,
        label: options?.itemToString?.(item) ?? defaultItemToString(item),
      };
    });
  }
  if (source) {
    throw Error("list-child-items expects source to be an array");
  }
};

export const childItems = (
  children: ReactNode,
): CollectionItemInput<ReactElement>[] | undefined => {
  if (children) {
    return mapReactElementChildren(children, (child) => {
      const element = child as ReactElement<ListItemElementProps>;
      const {
        "data-id": dataId,
        disabled,
        id = dataId,
        "data-expanded": dataExpanded,
        expanded = dataExpanded,
      } = element.props;
      return {
        childNodes: getChildNodes(child),
        disabled,
        expanded,
        header: childIsHeader(child),
        id,
        label: getChildLabel(element),
        selectable: childIsSelectable(child),
        value: child,
      };
    });
  }
};

const PathSeparators = new Set<string>(["/", "-", "."]);
// TODO where do we define or identify separators
const isPathSeparator = (char: string) => PathSeparators.has(char);

export const isParentPath = (parentPath: string, childPath: string): boolean =>
  childPath.startsWith(parentPath) &&
  isPathSeparator(childPath[parentPath.length]);

const PATH_SEPARATORS = new Set([".", "/"]);

function isDescendantOf(basePath: string, targetPath: string) {
  if (!targetPath.startsWith(basePath)) {
    return false;
  }
  return PATH_SEPARATORS.has(targetPath.charAt(basePath.length));
}

export function replaceCollectionItem<Item>(
  nodes: CollectionItem<Item>[],
  id: string,
  props: Partial<CollectionItem<Item>>,
): CollectionItem<Item>[] {
  let childNodes: CollectionItem<Item>[];
  const newNodes: CollectionItem<Item>[] = nodes.map((node) => {
    if (node.id === id) {
      return {
        ...node,
        ...props,
      };
    }
    if (isDescendantOf(node.id, id) && node.childNodes) {
      childNodes = replaceCollectionItem<Item>(node.childNodes, id, props);
      return {
        ...node,
        childNodes,
      };
    }
    return node;
  });

  return newNodes;
}
