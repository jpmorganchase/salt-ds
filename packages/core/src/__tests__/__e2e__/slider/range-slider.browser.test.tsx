import {
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  RangeSlider,
} from "@salt-ds/core";
import { composeStories } from "@storybook/react-vite";
import { describe, expect, it, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { pasteValue } from "~browser-test-utils/interactions";
import { act, renderWithSalt } from "~browser-test-utils/render";
import * as rangeSliderStories from "~stories/range-slider/range-slider.stories";

const { Default } = composeStories(rangeSliderStories);
const sliders = () => page.getByRole("slider");

function rail() {
  const element = document.querySelector<HTMLElement>(".saltSliderTrack-rail");
  if (!element) throw new Error("Range slider rail missing");
  return element;
}

async function press(index: number, key: string) {
  sliders().nth(index).element().focus();
  await userEvent.keyboard(key);
}

async function expectValues(start: string, end: string) {
  await expect.element(sliders().nth(0)).toHaveValue(start);
  await expect.element(sliders().nth(1)).toHaveValue(end);
}

function nextFrame() {
  return new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

async function dispatchPointer(
  target: EventTarget,
  type: "pointerdown" | "pointermove" | "pointerup",
  pointerType: "mouse" | "touch",
  clientX: number,
  clientY: number,
) {
  await act(async () => {
    target.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === "pointerup" ? 0 : 1,
        clientX,
        clientY,
        isPrimary: true,
        pointerId: 1,
        pointerType,
      }),
    );
  });
}

async function clickTrackAt(fraction: number) {
  const track = rail();
  const rect = track.getBoundingClientRect();
  await userEvent.click(track, {
    position: { x: Math.round(rect.width * fraction), y: rect.height / 2 },
  });
}

describe("Given a Range Slider", () => {
  it("renders with default props", async () => {
    await renderWithSalt(<Default />);
    await expect.element(sliders()).toHaveLength(2);
    await expectValues("0", "50");
  });

  it("aligns pointer and keyboard changes with the submitted range when min is offset", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <form>
        <Default
          min={1}
          max={11}
          step={2}
          startName="start"
          endName="end"
          defaultValue={[3, 7]}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />
      </form>,
    );
    await clickTrackAt(0.44);
    await expect.element(sliders().nth(0)).toHaveFocus();
    await userEvent.tab();
    await expect.element(sliders().nth(1)).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    const start = sliders().nth(0).element() as HTMLInputElement;
    const end = sliders().nth(1).element();
    expect(start.getAttribute("aria-valuenow")).toBe("5");
    expect(end.getAttribute("aria-valuenow")).toBe("9");
    const data = new FormData(start.form ?? undefined);
    expect([data.get("start"), data.get("end")]).toEqual(["5", "9"]);
    expect(onChange.mock.lastCall?.[1]).toEqual([5, 9]);
    expect(onChangeEnd.mock.lastCall?.[1]).toEqual([5, 9]);
  });

  it("rounds the upper thumb's computed decimal midpoint up by default", async () => {
    await renderWithSalt(<Default min={0.3} max={0.6} step={0.3} />);
    await expectValues("0.3", "0.6");
  });

  it("rounds both decimal midpoint ties toward the larger step", async () => {
    await renderWithSalt(
      <Default min={0.1} max={0.6} step={0.1} defaultValue={[0.25, 0.45]} />,
    );
    await expectValues("0.3", "0.5");
  });

  it("moves the start thumb when the track is clicked nearer to it", async () => {
    const onChange = vi.fn();
    await renderWithSalt(
      <Default min={0} max={10} defaultValue={[2, 8]} onChange={onChange} />,
    );
    await clickTrackAt(0.3);
    await expectValues("3", "8");
    await expect.element(sliders().nth(0)).toHaveFocus();
    expect(onChange.mock.lastCall?.[1]).toEqual([3, 8]);
  });

  it.each([
    ["before both thumbs", [5, 5], 0.2, ["2", "5"], 0],
    ["after both thumbs", [5, 5], 0.8, ["5", "8"], 1],
    ["midway between the thumbs", [2, 8], 0.5, ["5", "8"], 0],
  ] as const)(
    "moves the expected thumb when the track is clicked equally near both, %s",
    async (_, defaultValue, fraction, [start, end], focusedIndex) => {
      await renderWithSalt(
        <Default min={0} max={10} defaultValue={[...defaultValue]} />,
      );
      await clickTrackAt(fraction);
      await expectValues(start, end);
      await expect.element(sliders().nth(focusedIndex)).toHaveFocus();
    },
  );

  it("updates and reports values changed directly on an input, as assistive technology does", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <Default
        min={0}
        max={10}
        defaultValue={[2, 6]}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />,
    );

    await act(() => pasteValue(sliders().nth(0), "4"));
    await expectValues("4", "6");
    expect(onChange.mock.lastCall?.[1]).toEqual([4, 6]);
    expect(onChangeEnd.mock.lastCall?.[1]).toEqual([4, 6]);

    await act(() => pasteValue(sliders().nth(1), "3"));
    await expectValues("4", "4");
    expect(onChange.mock.lastCall?.[1]).toEqual([4, 4]);
  });

  it("applies aria-describedby to both thumb inputs", async () => {
    await renderWithSalt(
      <>
        <span id="external-description">Filters by price</span>
        <Default aria-describedby="external-description" />
      </>,
    );
    const described = Array.from(
      document.querySelectorAll('[aria-describedby~="external-description"]'),
    );
    expect(described).toEqual([
      sliders().nth(0).element(),
      sliders().nth(1).element(),
    ]);
  });

  it("describes both thumb inputs with FormField helper text", async () => {
    await renderWithSalt(
      <FormField>
        <FormFieldLabel>Price</FormFieldLabel>
        <RangeSlider />
        <FormFieldHelperText>Filter by price range</FormFieldHelperText>
      </FormField>,
    );
    await expect
      .element(sliders().nth(0))
      .toHaveAccessibleDescription(/Filter by price range/);
    await expect
      .element(sliders().nth(1))
      .toHaveAccessibleDescription(/Filter by price range/);
  });

  it("reports pointer changes and the final track range", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <Default
        min={0}
        max={10}
        defaultValue={[0, 2]}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />,
    );
    const track = rail();
    const rect = track.getBoundingClientRect();
    await userEvent.click(track, {
      delay: 100,
      position: { x: Math.round(rect.width * 0.7), y: rect.height / 2 },
    });
    await expectValues("0", "7");
    expect(onChange.mock.lastCall?.[1]).toEqual([0, 7]);
    expect(onChangeEnd.mock.lastCall?.[1]).toEqual([0, 7]);
  });

  it.each(["mouse", "touch"] as const)(
    "drags the second thumb with a %s pointer and stops on release",
    async (pointerType) => {
      const onChange = vi.fn();
      const onChangeEnd = vi.fn();
      await renderWithSalt(
        <Default
          min={0}
          max={10}
          defaultValue={[0, 1]}
          onChange={onChange}
          onChangeEnd={onChangeEnd}
        />,
      );
      const trackRect = rail().getBoundingClientRect();
      const dragX = trackRect.left + trackRect.width * 0.6;
      const afterReleaseX = trackRect.left + trackRect.width * 0.9;
      const pointerY = trackRect.top + trackRect.height / 2;
      const secondThumb = page.getByTestId("sliderThumb").nth(1);

      await dispatchPointer(
        secondThumb.element(),
        "pointerdown",
        pointerType,
        trackRect.left + trackRect.width * 0.1,
        pointerY,
      );
      await nextFrame();
      await dispatchPointer(
        window,
        "pointermove",
        pointerType,
        dragX,
        pointerY,
      );
      await expectValues("0", "6");
      await expect.element(sliders().nth(1)).toHaveFocus();
      await expect
        .element(secondThumb)
        .not.toHaveClass("saltSliderThumb-focusVisible");

      await dispatchPointer(window, "pointerup", pointerType, dragX, pointerY);
      await nextFrame();
      const valueAfterRelease = (sliders().nth(1).element() as HTMLInputElement)
        .value;
      expect(onChange.mock.lastCall?.[1]).toEqual([
        0,
        Number(valueAfterRelease),
      ]);
      expect(onChangeEnd.mock.lastCall?.[1]).toEqual([
        0,
        Number(valueAfterRelease),
      ]);

      await dispatchPointer(
        window,
        "pointermove",
        pointerType,
        afterReleaseX,
        pointerY,
      );
      await nextFrame();
      await expect.element(sliders().nth(1)).toHaveValue(valueAfterRelease);

      await userEvent.keyboard("{ArrowRight}");
      await expect
        .element(secondThumb)
        .toHaveClass("saltSliderThumb-focusVisible");
      await expect
        .element(sliders().nth(1))
        .toHaveValue(String(Number(valueAfterRelease) + 1));
    },
  );

  it("updates both thumbs through keyboard navigation", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <Default
        min={5}
        max={125}
        step={5}
        defaultValue={[25, 100]}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />,
    );
    await press(1, "{ArrowRight}");
    await expectValues("25", "105");
    await press(1, "{ArrowLeft}");
    await expectValues("25", "100");
    await press(0, "{PageUp}");
    await expectValues("35", "100");
    await press(0, "{PageDown}");
    await expectValues("25", "100");
    await press(0, "{Home}");
    await press(1, "{End}");
    await expectValues("5", "125");
    expect(onChange).toHaveBeenCalledTimes(6);
    expect(onChangeEnd).toHaveBeenCalledTimes(6);
  });

  it("ignores non-interactive keys", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <Default onChange={onChange} onChangeEnd={onChangeEnd} />,
    );
    await press(0, " ");
    expect(onChange).not.toHaveBeenCalled();
    expect(onChangeEnd).not.toHaveBeenCalled();
  });

  it("uses stepMultiplier for page navigation", async () => {
    await renderWithSalt(
      <Default defaultValue={[10, 20]} min={0} max={30} stepMultiplier={10} />,
    );
    await press(1, "{PageUp}");
    await expectValues("10", "30");
  });

  it("prevents thumbs from crossing", async () => {
    await renderWithSalt(<Default min={0} max={10} defaultValue={[4, 6]} />);
    await press(0, "{End}");
    await expectValues("6", "6");
    await press(1, "{Home}");
    await expectValues("6", "6");
  });

  it("does not move beyond min and max", async () => {
    await renderWithSalt(<Default min={5} max={20} defaultValue={[5, 20]} />);
    await press(0, "{ArrowLeft}");
    await press(1, "{ArrowRight}");
    await expectValues("5", "20");
  });

  it.each([
    [
      [-10, 5],
      [0, 5],
    ],
    [
      [5, 100],
      [5, 10],
    ],
    [
      [1.5, 8.5],
      [2, 9],
    ],
  ] as const)("normalizes default range %j", async (defaultValue, value) => {
    await renderWithSalt(
      <Default min={0} max={10} defaultValue={[...defaultValue]} />,
    );
    await expectValues(String(value[0]), String(value[1]));
  });

  it("confines both values to marks", async () => {
    await renderWithSalt(
      <Default
        min={0}
        max={10}
        defaultValue={[0, 10]}
        restrictToMarks
        marks={[
          { value: 2, label: "2" },
          { value: 5, label: "5" },
          { value: 9, label: "9" },
        ]}
      />,
    );
    await expectValues("2", "9");
    await press(0, "{ArrowRight}");
    await press(1, "{ArrowLeft}");
    await expectValues("5", "5");
  });

  it("renders inline labels and marks", async () => {
    await renderWithSalt(
      <Default
        min={0}
        max={10}
        marks={[
          { value: 2, label: "Two" },
          { value: 3, label: "Three" },
        ]}
        minLabel="Very low"
        maxLabel="Very high"
      />,
    );
    for (const text of ["Very low", "Very high", "Two", "Three"])
      await expect.element(page.getByText(text)).toBeInTheDocument();
  });

  it("doesn't add an empty aria-labelledby without label references", async () => {
    await renderWithSalt(
      <RangeSlider aria-label="Range" defaultValue={[2, 4]} />,
    );
    for (const input of await sliders().elements())
      expect(input).not.toHaveAttribute("aria-labelledby");
  });

  it("keeps its aria-label when the FormField label reference is unresolved", async () => {
    await renderWithSalt(
      <FormField id="range-field">
        <RangeSlider aria-label="Range" defaultValue={[2, 4]} />
      </FormField>,
    );
    for (const input of await sliders().elements()) {
      expect(input).toHaveAttribute("aria-labelledby", "label-range-field");
      expect(input).toHaveAccessibleName("Range");
    }
  });

  it("is disabled and omitted from tab order", async () => {
    await renderWithSalt(<Default disabled defaultValue={[2, 4]} />);
    for (const input of await sliders().elements())
      expect(input).toBeDisabled();
    await userEvent.tab();
    await expect.element(sliders().nth(0)).not.toHaveFocus();
    await expect.element(sliders().nth(1)).not.toHaveFocus();
  });

  it("formats tooltip and accessible values", async () => {
    await renderWithSalt(
      <Default defaultValue={[2, 4]} format={(value: number) => `${value}%`} />,
    );
    const thumbs = page.getByTestId("sliderThumb");
    await thumbs.nth(0).hover();
    await expect
      .element(page.getByTestId("sliderTooltip").nth(0))
      .toHaveTextContent("2%");
    await expect
      .element(sliders().nth(0))
      .toHaveAttribute("aria-valuetext", "2%");
  });

  it("omits tooltips when showTooltip is false", async () => {
    await renderWithSalt(<Default defaultValue={[2, 4]} showTooltip={false} />);
    await page.getByTestId("sliderThumb").nth(0).hover();
    await expect
      .element(page.getByTestId("sliderTooltip"))
      .not.toBeInTheDocument();
  });

  it("rounds using decimalPlaces", async () => {
    await renderWithSalt(
      <Default
        min={0}
        max={4.3}
        step={0.375}
        decimalPlaces={2}
        defaultValue={[0, 2]}
      />,
    );
    for (const value of ["0.38", "0.75", "1.13"]) {
      await press(0, "{ArrowRight}");
      await expect.element(sliders().nth(0)).toHaveValue(value);
      await expect
        .element(sliders().nth(0))
        .toHaveAttribute("aria-valuenow", value);
    }
  });

  it("keeps controlled values while reporting updates", async () => {
    const onChange = vi.fn();
    const onChangeEnd = vi.fn();
    await renderWithSalt(
      <Default
        min={0}
        max={10}
        value={[2, 7]}
        onChange={onChange}
        onChangeEnd={onChangeEnd}
      />,
    );
    await press(1, "{ArrowRight}");
    await expectValues("2", "7");
    expect(onChange.mock.lastCall?.[1]).toEqual([2, 8]);
    expect(onChangeEnd.mock.lastCall?.[1]).toEqual([2, 8]);
  });

  it("keeps step-aligned values when the range is uneven", async () => {
    await renderWithSalt(
      <Default min={0} max={1} step={0.3} defaultValue={[0, 0.3]} />,
    );
    for (const [key, value] of [
      ["{ArrowRight}", "0.6"],
      ["{ArrowRight}", "0.9"],
      ["{ArrowRight}", "0.9"],
      ["{ArrowLeft}", "0.6"],
      ["{ArrowLeft}", "0.3"],
      ["{ArrowLeft}", "0"],
    ] as const) {
      await press(1, key);
      await expect.element(sliders().nth(1)).toHaveValue(value);
    }
  });

  it("shows keyboard focus on the active thumb", async () => {
    await renderWithSalt(<Default />);
    await userEvent.tab();
    await expect.element(sliders().nth(0)).toHaveFocus();
    await expect
      .element(page.getByTestId("sliderThumb").nth(0))
      .toHaveClass("saltSliderThumb-focusVisible");
  });

  it("applies startName and endName", async () => {
    await renderWithSalt(<Default startName="minimum" endName="maximum" />);
    await expect.element(sliders().nth(0)).toHaveAttribute("name", "minimum");
    await expect.element(sliders().nth(1)).toHaveAttribute("name", "maximum");
  });
});
