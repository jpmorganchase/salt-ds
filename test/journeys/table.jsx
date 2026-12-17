import "@fontsource/open-sans/latin-400.css";
import "@fontsource/open-sans/latin-600.css";
import "@fontsource/open-sans/latin-700.css";
import "@salt-ds/theme/css/baseline.css";
import "@salt-ds/theme/index.css";
import { SaltProvider } from "@salt-ds/core";
import { createRoot } from "react-dom/client";
import { Variants } from "../../site/src/examples/table/Variants";

createRoot(document.body.appendChild(document.createElement("main"))).render(
  <SaltProvider>
    <div style={{ padding: 24 }}>
      <button type="button" style={{ marginBottom: 16 }}>
        Before
      </button>
      <Variants />
    </div>
  </SaltProvider>,
);
