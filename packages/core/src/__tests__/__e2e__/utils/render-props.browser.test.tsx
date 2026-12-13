import { Link, renderProps } from "@salt-ds/core";
import {
  type ComponentPropsWithoutRef,
  type CSSProperties,
  createRef,
  forwardRef,
} from "react";
import { describe, expect, it, vi } from "vitest";
import { page } from "vitest/browser";
import { render } from "vitest-browser-react";
import { renderWithSalt } from "~browser-test-utils/render";

const Button = (props: ComponentPropsWithoutRef<"button">) => (
  <button {...props} />
);

async function expectTestButton() {
  const button = page.getByRole("button", { name: "Button Children" });
  await expect.element(button).toBeInTheDocument();
  await expect.element(button).toHaveClass("test-class");
}

describe("renderProps function", () => {
  it("merges props into a rendered JSX element", async () => {
    await render(
      renderProps(Button, {
        render: <Button>Button Children</Button>,
        className: "test-class",
      }),
    );
    await expectTestButton();
  });

  it("calls a render function with the remaining props", async () => {
    await render(
      renderProps(Button, {
        render: (props: { className: string }) => (
          <Button className={props.className}>Button Children</Button>
        ),
        className: "test-class",
      }),
    );
    await expectTestButton();
  });

  it("renders the default component without a render prop", async () => {
    await render(
      renderProps("button", {
        className: "test-class",
        children: "Button Children",
      }),
    );
    await expectTestButton();
  });

  it("throws without a type or render prop", () => {
    expect(() =>
      renderProps(null, {
        className: "test-class",
        children: "Button Children",
      }),
    ).toThrow("Type or render should be provided");
  });

  it("renders JSX when the default type is null", async () => {
    await render(
      renderProps(null, {
        render: <Button>Button Children</Button>,
        className: "test-class",
      }),
    );
    await expectTestButton();
  });

  it("calls a render function when the default type is null", async () => {
    await render(
      renderProps(null, {
        render: (props: { className: string }) => (
          <Button className={props.className}>Button Children</Button>
        ),
        className: "test-class",
      }),
    );
    await expectTestButton();
  });

  it("shallow-merges style objects", async () => {
    await render(
      renderProps(Button, {
        render: (
          <Button style={{ padding: 8, color: "red" }}>Button Children</Button>
        ),
        style: { margin: 4, color: "blue" },
      }),
    );
    const style = getComputedStyle(page.getByRole("button").element());
    expect(style.margin).toBe("4px");
    expect(style.padding).toBe("8px");
    expect(style.color).toBe("rgb(255, 0, 0)");
  });

  it("preserves host CSS custom properties", async () => {
    await render(
      renderProps(Button, {
        render: (
          <Button style={{ padding: 8 }} data-testid="render-target">
            Button Children
          </Button>
        ),
        style: { "--my-var": "42" } as CSSProperties,
      }),
    );
    const style =
      page.getByTestId("render-target").element().getAttribute("style") ?? "";
    expect(style).toContain("--my-var");
    expect(style).toContain("padding");
  });

  it("preserves the only ref when the other ref is null", async () => {
    const childRef = createRef<HTMLAnchorElement>();
    const componentRef = createRef<HTMLAnchorElement>();
    const { unmount } = await renderWithSalt(
      <>
        <Link
          render={
            <a href="#first" ref={childRef}>
              First
            </a>
          }
        />
        <Link
          ref={componentRef}
          render={
            <a href="#second" ref={null}>
              Second
            </a>
          }
        />
      </>,
    );
    expect(childRef.current).toBe(
      page.getByRole("link", { name: "First" }).element(),
    );
    expect(componentRef.current).toBe(
      page.getByRole("link", { name: "Second" }).element(),
    );
    await unmount();
    expect(childRef.current).toBeNull();
    expect(componentRef.current).toBeNull();
  });

  it("sets both the component's ref and the render element's ref", async () => {
    const RenderButton = forwardRef<
      HTMLButtonElement,
      ComponentPropsWithoutRef<"button">
    >(function RenderButton(props, ref) {
      return <button ref={ref} {...props} />;
    });
    const ComponentWithRenderProp = forwardRef<
      HTMLButtonElement,
      ComponentPropsWithoutRef<"button"> & {
        render?: Parameters<typeof renderProps>[1]["render"];
      }
    >(function ComponentWithRenderProp(props, ref) {
      return renderProps("button", { ...props, ref });
    });
    const componentRef = createRef<HTMLButtonElement>();
    const renderRef = createRef<HTMLButtonElement>();

    await render(
      <ComponentWithRenderProp
        ref={componentRef}
        render={<RenderButton ref={renderRef}>Button Children</RenderButton>}
      />,
    );

    const button = await page
      .getByRole("button", { name: "Button Children" })
      .element();
    expect(componentRef.current).toBe(button);
    expect(renderRef.current).toBe(button);
  });

  it("keeps separate cleanup state when two mounted links use the same ref pair", async () => {
    const componentNodes = new Set<HTMLAnchorElement>();
    const renderNodes = new Set<HTMLAnchorElement>();
    const track = (nodes: Set<HTMLAnchorElement>) =>
      vi.fn((node: HTMLAnchorElement | null) => {
        if (!node) return;
        nodes.add(node);
        return () => {
          nodes.delete(node);
        };
      });
    const componentRef = track(componentNodes);
    const renderRef = track(renderNodes);
    const renderAnchor = (
      <a ref={renderRef} href="#link">
        Example link
      </a>
    );
    const links = (first: boolean, secondTitle: string) => (
      <>
        {first && (
          <Link aria-label="First" ref={componentRef} render={renderAnchor} />
        )}
        <Link
          aria-label={secondTitle}
          ref={componentRef}
          render={renderAnchor}
        />
      </>
    );
    const { rerender, unmount } = await renderWithSalt(links(true, "Second"));
    const first = page.getByRole("link", { name: "First" }).element();
    const second = page.getByRole("link", { name: "Second" }).element();
    expect([...componentNodes]).toEqual([first, second]);
    expect([...renderNodes]).toEqual([first, second]);
    const componentAttaches = componentRef.mock.calls.length;
    const renderAttaches = renderRef.mock.calls.length;

    await rerender(links(false, "Updated"));
    expect(page.getByRole("link", { name: "Updated" }).element()).toBe(second);
    expect([...componentNodes]).toEqual([second]);
    expect([...renderNodes]).toEqual([second]);
    expect(componentRef).toHaveBeenCalledTimes(componentAttaches);
    expect(renderRef).toHaveBeenCalledTimes(renderAttaches);

    await unmount();
    expect(componentNodes.size).toBe(0);
    expect(renderNodes.size).toBe(0);
  });
});
