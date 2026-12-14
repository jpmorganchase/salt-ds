import {
  ComboBox,
  FormField,
  FormFieldHelperText,
  FormFieldLabel,
  Option,
  OptionGroup,
  StackLayout,
} from "@salt-ds/core";
import { SearchIcon } from "@salt-ds/icons";
import type { Meta, StoryFn } from "@storybook/react-vite";
import { QAContainer, type QAContainerProps } from "docs/components";

import { usStateExampleData } from "../assets/exampleData";

export default {
  title: "Core/Combo Box/Combo Box QA",
  component: ComboBox,
} as Meta<typeof ComboBox>;

const groupedOptions = usStateExampleData.slice(0, 5).reduce(
  (acc, option) => {
    const groupName = option[0];
    if (!acc[groupName]) {
      acc[groupName] = [];
    }
    acc[groupName].push(option);
    return acc;
  },
  {} as Record<string, typeof usStateExampleData>,
);

const first5States = usStateExampleData.slice(0, 5);

export const OpenExamples: StoryFn<QAContainerProps> = () => (
  <QAContainer cols={4} itemPadding={12} transposeDensity>
    <FormField>
      <FormFieldLabel>Default example</FormFieldLabel>
      <ComboBox placeholder="State" open>
        {Object.entries(groupedOptions).map(([firstLetter, options]) => (
          <OptionGroup label={firstLetter} key={firstLetter}>
            {options.map((state) => (
              <Option value={state} key={state}>
                {state}
              </Option>
            ))}
          </OptionGroup>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
  </QAContainer>
);

OpenExamples.parameters = {
  chromatic: {
    disableSnapshot: false,
  },
};

export const OpenMultiselectExamples: StoryFn<QAContainerProps> = () => (
  <QAContainer cols={4} itemPadding={12} transposeDensity>
    <FormField>
      <FormFieldLabel>Multi-select example</FormFieldLabel>
      <ComboBox multiselect defaultSelected={first5States.slice(0, 3)} open>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
  </QAContainer>
);

OpenMultiselectExamples.parameters = {
  chromatic: {
    disableSnapshot: false,
  },
};

export const ClosedExamples: StoryFn<QAContainerProps> = () => (
  <QAContainer cols={4} itemPadding={12} transposeDensity vertical width={1200}>
    <FormField>
      <FormFieldLabel>Default example</FormFieldLabel>
      <ComboBox>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Read-only example</FormFieldLabel>
      <ComboBox readOnly>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled example</FormFieldLabel>
      <ComboBox disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled multi-select example</FormFieldLabel>
      <ComboBox disabled multiselect defaultSelected={first5States}>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Read-only multi-select example</FormFieldLabel>
      <ComboBox readOnly multiselect defaultSelected={first5States}>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Read-only truncated multi-select example</FormFieldLabel>
      <ComboBox readOnly multiselect defaultSelected={first5States} truncate>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Multi-select example</FormFieldLabel>
      <ComboBox multiselect defaultSelected={first5States}>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Truncated multi-select example</FormFieldLabel>
      <ComboBox multiselect defaultSelected={first5States} truncate>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Default bordered example</FormFieldLabel>
      <ComboBox bordered>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled bordered example</FormFieldLabel>
      <ComboBox bordered disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Read-only bordered example</FormFieldLabel>
      <ComboBox bordered readOnly>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled secondary example</FormFieldLabel>
      <ComboBox variant="secondary" disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled secondary bordered example</FormFieldLabel>
      <ComboBox variant="secondary" bordered disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled tertiary example</FormFieldLabel>
      <ComboBox variant="tertiary" disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Disabled tertiary bordered example</FormFieldLabel>
      <ComboBox variant="tertiary" bordered disabled>
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <FormField>
      <FormFieldLabel>Success Multiselect example</FormFieldLabel>
      <ComboBox
        validationStatus="success"
        multiselect
        defaultSelected={first5States}
      >
        {first5States.map((state) => (
          <Option value={state} key={state}>
            {state}
          </Option>
        ))}
      </ComboBox>
      <FormFieldHelperText>This is some help text</FormFieldHelperText>
    </FormField>
    <ComboBox variant="secondary" multiselect defaultSelected={first5States}>
      {first5States.map((state) => (
        <Option value={state} key={state}>
          {state}
        </Option>
      ))}
    </ComboBox>
    <ComboBox variant="tertiary" multiselect defaultSelected={first5States}>
      {first5States.map((state) => (
        <Option value={state} key={state}>
          {state}
        </Option>
      ))}
    </ComboBox>
  </QAContainer>
);

ClosedExamples.parameters = {
  chromatic: {
    disableSnapshot: false,
  },
};

export const OpenWithSingleSelectionExamples: StoryFn<
  QAContainerProps
> = () => (
  <QAContainer cols={2} itemPadding={12} width={800} vertical>
    <StackLayout gap={10}>
      <ComboBox placeholder="State" open defaultSelected={["Alaska"]}>
        <Option value={"Alaska"} />
      </ComboBox>
      <ComboBox multiselect open defaultSelected={["Alaska"]}>
        <Option value={"Alaska"} />
      </ComboBox>
    </StackLayout>
    <ComboBox open defaultSelected={["Alaska"]} style={{ marginBottom: 280 }}>
      <OptionGroup label={"A"}>
        <Option value={"Alaska"} />
      </OptionGroup>
      {/* empty group to ensure borders are not overlapping */}
      <OptionGroup label={"C"} />
    </ComboBox>
  </QAContainer>
);

OpenWithSingleSelectionExamples.parameters = {
  chromatic: { disableSnapshot: false },
};

export const EndAdornmentExamples: StoryFn<QAContainerProps> = () => (
  <QAContainer cols={4} itemPadding={12} transposeDensity vertical width={1200}>
    <ComboBox endAdornment={<SearchIcon aria-hidden />} />
    <ComboBox bordered endAdornment={<SearchIcon aria-hidden />} />
    <ComboBox endAdornment={<SearchIcon aria-hidden />}>
      {first5States.map((state) => (
        <Option value={state} key={state} />
      ))}
    </ComboBox>
    <ComboBox bordered endAdornment={<SearchIcon aria-hidden />}>
      {first5States.map((state) => (
        <Option value={state} key={state} />
      ))}
    </ComboBox>
    <ComboBox
      readOnly
      defaultSelected={[first5States[0]]}
      endAdornment={<SearchIcon aria-hidden />}
    >
      {first5States.map((state) => (
        <Option value={state} key={state} />
      ))}
    </ComboBox>
    <ComboBox
      bordered
      readOnly
      multiselect
      defaultSelected={first5States}
      endAdornment={<SearchIcon aria-hidden />}
    >
      {first5States.map((state) => (
        <Option value={state} key={state} />
      ))}
    </ComboBox>
    <ComboBox
      validationStatus="warning"
      endAdornment={<SearchIcon aria-hidden />}
    />
    <ComboBox
      bordered
      validationStatus="warning"
      endAdornment={<SearchIcon aria-hidden />}
    />
    <ComboBox bordered validationStatus="error">
      {first5States.map((state) => (
        <Option value={state} key={state} />
      ))}
    </ComboBox>
  </QAContainer>
);

EndAdornmentExamples.parameters = {
  chromatic: { disableSnapshot: false },
};
