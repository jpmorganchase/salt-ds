import { Rolldown } from "tsdown";

function getRenderFunction(call) {
  while (call?.type === "TSAsExpression") call = call.expression;
  if (call?.callee?.name === "memo") call = call.arguments[0];
  if (call?.callee?.name !== "forwardRef") return;
  const render = call.arguments[0];
  if (render?.type === "FunctionExpression" && render.id) return render;
}

// A consumer bundler can rename the inner Button in
// const Button = forwardRef(function Button() { ... }) to Button2.
// Name the render function so DevTools keeps the original label without
// changing the wrapper's displayName, which Lab ToolbarField inspects.
export function componentDisplayNames() {
  return {
    name: "salt-component-display-names",
    transform: {
      filter: { id: /\.tsx?$/, code: /\bforwardRef\b/ },
      handler(code, id) {
        const { body } = this.parse(code, {
          lang: id.endsWith(".tsx") ? "tsx" : "ts",
        });
        const importsForwardRef = body.some(
          (node) =>
            node.type === "ImportDeclaration" &&
            node.source.value === "react" &&
            node.specifiers.some(
              ({ imported, local }) =>
                imported?.name === "forwardRef" && local.name === "forwardRef",
            ),
        );
        if (!importsForwardRef) return;

        const source = new Rolldown.RolldownMagicString(code);
        for (const node of body) {
          const declaration = node.declaration ?? node;
          if (declaration.type !== "VariableDeclaration") continue;
          for (const { init } of declaration.declarations) {
            const render = getRenderFunction(init);
            if (!render) continue;
            const name = render.id.name;
            // Keep the assignment local so minifiers can inline the original
            // render function when they remove the development branch.
            source.appendLeft(
              render.start,
              `/* @__PURE__ */ (() => { const ${name} = `,
            );
            source.appendLeft(
              render.end,
              `; if (process.env.NODE_ENV !== "production") ${name}.displayName = ${JSON.stringify(name)};
                return ${name}; })()`,
            );
          }
        }
        if (!source.hasChanged()) return;
        return {
          code: source.toString(),
          map: source.generateMap({ source: id, hires: true }).toString(),
        };
      },
    },
  };
}
