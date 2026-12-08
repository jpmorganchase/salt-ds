import {
  Accordion,
  AccordionGroup,
  AccordionHeader,
  AccordionHeading,
  AccordionPanel,
  type AccordionProps,
  AccordionTrigger,
} from "@salt-ds/core";
import { Component, createRef, type ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { renderWithSalt } from "~browser-test-utils/render";

interface DetailsSpyProps {
  children?: ReactNode;
  onMount?: () => void;
  onUnmount?: () => void;
  onUpdated?: () => void;
}

class DetailsSpy extends Component<DetailsSpyProps> {
  componentDidMount() {
    this.props.onMount?.();
  }

  componentDidUpdate() {
    this.props.onUpdated?.();
  }

  componentWillUnmount() {
    this.props.onUnmount?.();
  }

  render() {
    return <p>Detailed text</p>;
  }
}

type AccordionExampleProps = Pick<AccordionProps, "onToggle"> & DetailsSpyProps;

function AccordionExample({
  onToggle,
  onMount,
  onUnmount,
  onUpdated,
}: AccordionExampleProps) {
  return (
    <Accordion onToggle={onToggle}>
      <AccordionHeader>Summary Text</AccordionHeader>
      <AccordionPanel>
        <DetailsSpy
          onMount={onMount}
          onUnmount={onUnmount}
          onUpdated={onUpdated}
        />
      </AccordionPanel>
    </Accordion>
  );
}

describe("GIVEN an Accordion", () => {
  it("renders collapsed", async () => {
    await renderWithSalt(<AccordionExample />);
    await expect
      .element(page.getByRole("button"))
      .toHaveAttribute("aria-expanded", "false");
  });

  it("does not focus collapsed content", async () => {
    await renderWithSalt(
      <div>
        <button type="button">start</button>
        <Accordion value="example">
          <AccordionHeader>Summary Text</AccordionHeader>
          <AccordionPanel>
            <button type="button">do not receive focus</button>
          </AccordionPanel>
        </Accordion>
        <button type="button">end</button>
      </div>,
    );

    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "start" }))
      .toHaveFocus();
    await userEvent.tab();
    await userEvent.tab();
    await expect
      .element(page.getByRole("button", { name: "end" }))
      .toHaveFocus();
  });

  it("exports the trigger as the same button component as the header", () => {
    expect(AccordionTrigger).toBe(AccordionHeader);
  });

  it.each([1, 2, 3, 4, 5, 6] as const)(
    "renders a native level %i heading and forwards both refs",
    async (level) => {
      const headingRef = createRef<HTMLHeadingElement>();
      const triggerRef = createRef<HTMLButtonElement>();
      await renderWithSalt(
        <Accordion>
          <AccordionHeading level={level} ref={headingRef}>
            <AccordionTrigger ref={triggerRef}>
              Payment details
            </AccordionTrigger>
          </AccordionHeading>
          <AccordionPanel>Panel content</AccordionPanel>
        </Accordion>,
      );

      const heading = page.getByRole("heading", {
        level,
        name: "Payment details",
      });
      const trigger = heading.getByRole("button", { name: "Payment details" });
      expect(headingRef.current).toBe(heading.element());
      expect(headingRef.current?.tagName).toBe(`H${level}`);
      expect(triggerRef.current).toBe(trigger.element());
      expect(triggerRef.current?.tagName).toBe("BUTTON");
      expect(triggerRef.current?.parentElement).toBe(headingRef.current);
      expect(headingRef.current?.childElementCount).toBe(1);
    },
  );

  it("toggles the linked panel and keeps the heading out of the tab order", async () => {
    await renderWithSalt(
      <AccordionGroup>
        <Accordion>
          <AccordionHeading level={3}>
            <AccordionTrigger id="payment-trigger">
              Payment details
            </AccordionTrigger>
          </AccordionHeading>
          <AccordionPanel id="payment-panel" data-testid="payment-panel">
            <input aria-label="Cardholder name" />
          </AccordionPanel>
        </Accordion>
        <Accordion>
          <AccordionHeading level={3}>
            <AccordionTrigger>Shipping details</AccordionTrigger>
          </AccordionHeading>
          <AccordionPanel>Shipping panel</AccordionPanel>
        </Accordion>
      </AccordionGroup>,
    );

    const payment = page.getByRole("button", { name: "Payment details" });
    const shipping = page.getByRole("button", { name: "Shipping details" });
    await expect
      .element(payment)
      .toHaveAttribute("aria-controls", "payment-panel");
    await userEvent.tab();
    await expect.element(payment).toHaveFocus();
    await userEvent.tab();
    await expect.element(shipping).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(payment).toHaveFocus();

    await userEvent.keyboard("{Enter}");
    await expect.element(payment).toHaveAttribute("aria-expanded", "true");
    const panel = page.getByRole("region", { name: "Payment details" });
    await expect
      .element(panel)
      .toHaveAttribute("aria-labelledby", "payment-trigger");
    await userEvent.tab();
    await expect.element(panel.getByRole("textbox")).toHaveFocus();
    await userEvent.tab();
    await expect.element(shipping).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(panel.getByRole("textbox")).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect.element(payment).toHaveFocus();
    await userEvent.keyboard(" ");
    await expect.element(payment).toHaveAttribute("aria-expanded", "false");
    await expect
      .element(page.getByTestId("payment-panel"))
      .toHaveStyle({ visibility: "hidden" });
    await userEvent.tab();
    await expect.element(shipping).toHaveFocus();
  });

  it.each([
    { label: "Payment details", width: 320 },
    { label: "Payment details", width: 320, status: "warning" },
    { label: "Payment details for the selected account", width: 130 },
  ] as const)(
    "keeps the header spacing with $label ($width px, $status)",
    async ({ label, width, ...props }) => {
      await renderWithSalt(
        <div style={{ width }}>
          <Accordion {...props}>
            <AccordionHeader data-testid="original-header">
              {label}
            </AccordionHeader>
          </Accordion>
          <Accordion {...props}>
            <AccordionHeading level={3} data-testid="heading">
              <AccordionTrigger data-testid="wrapped-trigger">
                {label}
              </AccordionTrigger>
            </AccordionHeading>
          </Accordion>
        </div>,
      );

      const original = page.getByTestId("original-header").element();
      const wrapped = page.getByTestId("wrapped-trigger").element();
      const heading = page.getByTestId("heading").element();
      const { marginBlockStart, marginBlockEnd } = getComputedStyle(heading);
      expect(marginBlockStart).toBe("0px");
      expect(marginBlockEnd).toBe("0px");
      expect(heading.getBoundingClientRect().height).toBe(
        wrapped.getBoundingClientRect().height,
      );
      expect(wrapped.getBoundingClientRect().height).toBe(
        original.getBoundingClientRect().height,
      );
    },
  );

  it("renders the details", async () => {
    const onMount = vi.fn();
    await renderWithSalt(<AccordionExample onMount={onMount} />);
    await page.getByRole("button").click();
    expect(onMount).toHaveBeenCalled();
  });

  it("expands and calls onToggle", async () => {
    const onToggle = vi.fn();
    await renderWithSalt(<AccordionExample onToggle={onToggle} />);
    const button = page.getByRole("button");

    await button.click();
    await expect.element(button).toHaveAttribute("aria-expanded", "true");
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it("does not remount details on expansion", async () => {
    const onMount = vi.fn();
    const onUnmount = vi.fn();
    await renderWithSalt(
      <AccordionExample onMount={onMount} onUnmount={onUnmount} />,
    );
    // Strict Mode mounts components an extra time in development, so compare
    // against the calls made by the initial render.
    const mounts = onMount.mock.calls.length;
    const unmounts = onUnmount.mock.calls.length;
    await page.getByRole("button").click();
    expect(onMount).toHaveBeenCalledTimes(mounts);
    expect(onUnmount).toHaveBeenCalledTimes(unmounts);
  });

  it("collapses when clicked again", async () => {
    const onToggle = vi.fn();
    await renderWithSalt(<AccordionExample onToggle={onToggle} />);
    const button = page.getByRole("button");

    await button.click();
    await button.click();
    await expect.element(button).toHaveAttribute("aria-expanded", "false");
    expect(onToggle).toHaveBeenCalledTimes(2);
  });

  it("keeps details mounted after collapse", async () => {
    const onUnmount = vi.fn();
    await renderWithSalt(<AccordionExample onUnmount={onUnmount} />);
    const unmounts = onUnmount.mock.calls.length;
    const button = page.getByRole("button");
    await button.click();
    await button.click();
    expect(onUnmount).toHaveBeenCalledTimes(unmounts);
  });

  it("supports custom header and panel ids", async () => {
    await renderWithSalt(
      <Accordion value="example" expanded>
        <AccordionHeader id="custom-header-id">Summary Text</AccordionHeader>
        <AccordionPanel id="custom-panel-id">Panel content</AccordionPanel>
      </Accordion>,
    );
    const button = page.getByRole("button");
    const region = page.getByRole("region");

    await expect.element(button).toHaveAttribute("id", "custom-header-id");
    await expect
      .element(region)
      .toHaveAttribute("aria-labelledby", "custom-header-id");
    await expect.element(region).toHaveAttribute("id", "custom-panel-id");
    await expect
      .element(button)
      .toHaveAttribute("aria-controls", "custom-panel-id");
  });
});
