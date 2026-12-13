import {
  type ComponentProps,
  cloneElement,
  type ElementType,
  isValidElement,
  type ReactElement,
  type Ref,
} from "react";
import { forkRef } from "./forkRef";
import { getRefFromChildren } from "./getRefFromChildren";
import { mergeProps } from "./mergeProps";
import { useForkRef } from "./useForkRef";

export interface RenderPropsType {
  render?: ReactElement | ((props: any) => ReactElement);
}

type Props<Type extends ElementType> = RenderPropsType & ComponentProps<Type>;

export function renderProps<Type extends ElementType>(
  Type: Type | null,
  props: Props<Type>,
): ReactElement {
  return renderElement(Type, props, forkRef);
}

/** @internal Use in a component to retain the merged ref for that mount. */
export function useRenderProps<Type extends ElementType>(
  Type: Type | null,
  props: Props<Type>,
): ReactElement {
  const componentRef = (props as { ref?: Ref<unknown> }).ref;
  const renderRef = isValidElement(props.render)
    ? getRefFromChildren(props.render)
    : null;
  const shouldMerge = componentRef && renderRef && componentRef !== renderRef;
  const mergedRef = useForkRef(
    shouldMerge ? componentRef : null,
    shouldMerge ? renderRef : null,
  );
  return renderElement(Type, props, () => mergedRef);
}

function renderElement<Type extends ElementType>(
  Type: Type | null,
  props: Props<Type>,
  mergeRef: (left: Ref<unknown>, right: Ref<unknown>) => Ref<unknown>,
): ReactElement {
  const { render, ...rest } = props;
  // Case 1: If render is a valid React element, clone it with merged props
  if (isValidElement(render)) {
    const renderProps = render.props as ComponentProps<Type>;
    const mergedProps = mergeProps(rest, renderProps);
    // Keep both the component's ref and the render element's own ref.
    const componentRef = (rest as { ref?: Ref<unknown> }).ref;
    const renderRef = getRefFromChildren(render) as Ref<unknown> | null;
    if (componentRef && renderRef && componentRef !== renderRef) {
      mergedProps.ref = mergeRef(componentRef, renderRef);
    } else if (componentRef || renderRef) {
      // Before React 19 the child's ref isn't enumerable in render.props.
      // A null ref on either side mustn't overwrite the other ref.
      mergedProps.ref = componentRef ?? renderRef;
    }
    return cloneElement(render, mergedProps);
  }

  const restProps = rest as ComponentProps<Type>;

  // Case 2: If render is a function, call it with the rest of the props
  if (typeof render === "function") {
    const renderedElement = render(restProps);
    if (isValidElement(renderedElement)) {
      return renderedElement;
    }
    throw new Error("Render function did not return a valid React element");
  }

  if (Type) {
    // Case 3: If render is not provided, render the Type component with the rest of the props
    return <Type {...restProps} />;
  }

  throw new Error("Type or render should be provided");
}
