import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-600.css";
import "@fontsource/open-sans/latin-700.css";
import "@salt-ds/theme/css/baseline.css";
import "@salt-ds/theme/css/theme-next.css";
import "@salt-ds/theme/index.css";
import {
  Button,
  Checkbox,
  DensityValues,
  Input,
  ModeValues,
  SaltProvider,
  SaltProviderNext,
} from "@salt-ds/core";
import { createRoot } from "react-dom/client";

const themes = [
  { name: "salt", Provider: SaltProvider, options: {} },
  {
    name: "salt-next",
    Provider: SaltProviderNext,
    options: { accent: "teal", corner: "rounded" },
  },
] as const;

createRoot(document.body.appendChild(document.createElement("main"))).render(
  themes.map(({ name, Provider, options }) =>
    ModeValues.map((mode) => (
      <section key={`${name}-${mode}`} data-example={`${name}-${mode}`}>
        {DensityValues.map((density) => (
          <Provider
            key={density}
            applyClassesTo="scope"
            mode={mode}
            density={density}
            {...options}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "76px 1fr 150px auto auto auto",
                alignItems: "center",
                background: "var(--salt-container-primary-background)",
                gap: "var(--salt-spacing-100)",
                padding: 16,
              }}
            >
              <span>{density}</span>
              <Input
                aria-label="Recipient"
                defaultValue="Alex Chen"
                validationStatus="error"
              />
              <Checkbox defaultChecked label="Notify me" />
              <Button disabled>Delete</Button>
              <Button appearance="bordered">Cancel</Button>
              <Button sentiment="accented">Save</Button>
            </div>
          </Provider>
        ))}
      </section>
    )),
  ),
);
