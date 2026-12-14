import type { ComponentProps, ElementType, ReactElement } from "react";
import { forkRef } from "./forkRef";
import { renderElement } from "./renderElement";

export { useRenderProps } from "./renderElement";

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
