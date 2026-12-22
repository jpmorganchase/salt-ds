import {
  FormField,
  FormFieldLabel,
  NumberInput,
  StackLayout,
} from "@salt-ds/core";

const decimal = new Intl.NumberFormat("en-US", {
  useGrouping: false,
  maximumSignificantDigits: 17,
});

export const FormattingSuffixPrefix = () => {
  return (
    <StackLayout style={{ width: "256px" }}>
      <FormField>
        <FormFieldLabel>Discount (percent)</FormFieldLabel>
        <NumberInput
          defaultValue={12}
          pattern={(inputValue) =>
            inputValue === "" ||
            inputValue === "-" ||
            inputValue === "+" ||
            /^[+-]?(\d+(\.\d*)?|\.\d+)%?$/.test(inputValue)
          }
          format={(value) =>
            Number.isFinite(Number(value))
              ? `${decimal.format(Number(value))}%`
              : value
          }
          parse={(value) => {
            if (!value.length) {
              return null;
            }
            return Number.parseFloat(value.replace(/%/g, ""));
          }}
          onNumberChange={(_event, newValue) => {
            console.log(`Number changed to ${newValue}`);
          }}
        />
      </FormField>
      <FormField>
        <FormFieldLabel>Price (USD)</FormFieldLabel>
        <NumberInput
          defaultValue={12}
          pattern={(inputValue) =>
            inputValue === "" ||
            inputValue === "-" ||
            inputValue === "+" ||
            /^\$?[+-]?(\d+(\.\d*)?|\.\d+)?$/.test(inputValue)
          }
          format={(value) =>
            Number.isFinite(Number(value))
              ? `$${decimal.format(Number(value))}`
              : value
          }
          parse={(value) => {
            if (!value.length) {
              return null;
            }
            if (value === "$") {
              return 0;
            }
            const parsedValue = value.replace(/\$/g, "");
            return Number.parseFloat(parsedValue);
          }}
          onNumberChange={(_event, newValue) => {
            console.log(`Number changed to ${newValue}`);
          }}
        />
      </FormField>
    </StackLayout>
  );
};
