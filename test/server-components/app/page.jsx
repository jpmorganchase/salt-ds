import {
  Button,
  getCurrentBreakpoint,
  makePrefixer,
  resolveResponsiveValue,
  StackLayout,
  Text,
} from "@salt-ds/core";
import { AddIcon } from "@salt-ds/icons";

// Run the utilities in the Server Component, not in a client wrapper.
const withBaseName = makePrefixer("serverComponent");

export default function CorePage() {
  const breakpoint = getCurrentBreakpoint({ xs: 0, sm: 600 }, 640);
  const spacing = resolveResponsiveValue({ xs: "small", sm: "wide" }, [
    breakpoint,
  ]);

  return (
    <StackLayout>
      <Text className={withBaseName("text")}>Core components</Text>
      <span data-testid="server-responsive-value">{`${breakpoint}:${spacing}`}</span>
      <Button>Button</Button>
      <AddIcon aria-label="Add" />
    </StackLayout>
  );
}
