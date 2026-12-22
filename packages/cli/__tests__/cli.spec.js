import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BEGIN_MARKER, END_MARKER } from "../lib/agents-md.mjs";
import { run } from "../lib/cli.mjs";

const roots = [];
afterEach(() => {
  vi.unstubAllEnvs();
  for (const root of roots.splice(0))
    rmSync(root, { recursive: true, force: true });
});

function write(root, name, content) {
  const file = path.join(root, name);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(
    file,
    typeof content === "string" ? content : JSON.stringify(content),
  );
}

/** An application with Salt packages that ship agent docs, and optionally check data. */
function project({
  manifest = { name: "app", scripts: { typecheck: "tsc --noEmit" } },
  withCheckData = true,
} = {}) {
  const root = mkdtempSync(path.join(tmpdir(), "salt-ds-cli-test-"));
  roots.push(root);
  write(root, "package.json", `${JSON.stringify(manifest, null, 2)}\n`);
  for (const [directory, version, data] of [
    [
      "core",
      "1.73.0",
      {
        components: {
          Button: {
            page: "components/button.md",
            deprecatedProps: { variant: "Use `appearance` instead." },
          },
        },
      },
    ],
    [
      "theme",
      "1.48.0",
      {
        pages: ["tokens.md"],
        tokens: {
          "--salt-size-fixed-100": ["current", 0],
          "--salt-size-border": ["deprecated", 0, ["--salt-size-fixed-100"]],
        },
      },
    ],
  ]) {
    const name = `@salt-ds/${directory}`;
    const docs = path.join(root, "node_modules", "@salt-ds", directory, "docs");
    write(root, `node_modules/${name}/package.json`, { name, version });
    write(docs, "index.md", `# ${name}`);
    write(docs, "components/button.md", "# Button");
    write(docs, "manifest.json", {
      schemaVersion: 1,
      name,
      version,
      pages: [{ path: "components/button.md", title: "Button" }],
    });
    if (withCheckData) {
      write(docs, "salt-check.json", {
        schemaVersion: 1,
        name,
        version,
        ...data,
      });
    }
  }
  return root;
}

async function salt(root, args) {
  const log = [];
  const code = await run(args, { cwd: root, log: (line) => log.push(line) });
  return { code, log };
}

const readManifest = (root) =>
  JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));

/** Install the real executable without a registry, with both package-manager shims. */
function installCli(root) {
  for (const entry of ["bin", "lib", "package.json"]) {
    cpSync(
      new URL(`../${entry}`, import.meta.url),
      path.join(root, "node_modules/@salt-ds/cli", entry),
      { recursive: true },
    );
  }
  const bin = path.join(root, "node_modules/.bin");
  mkdirSync(bin, { recursive: true });
  writeFileSync(
    path.join(bin, "salt-ds"),
    '#!/usr/bin/env node\nimport("../@salt-ds/cli/bin/salt-ds.mjs");\n',
    { mode: 0o755 },
  );
  writeFileSync(
    path.join(bin, "salt-ds.cmd"),
    '@echo off\r\nnode "%~dp0\\..\\@salt-ds\\cli\\bin\\salt-ds.mjs" %*\r\n',
  );
}

describe("salt-ds init", () => {
  it.each([
    ["AGENTS.md", [BEGIN_MARKER, BEGIN_MARKER, END_MARKER]],
    ["AGENTS.md", [BEGIN_MARKER, END_MARKER, END_MARKER]],
    ["AGENTS.md", [END_MARKER, BEGIN_MARKER]],
    ["AGENTS.md", [BEGIN_MARKER, BEGIN_MARKER, END_MARKER, END_MARKER]],
    [
      ".github/copilot-instructions.md",
      [BEGIN_MARKER, END_MARKER, BEGIN_MARKER, END_MARKER],
    ],
  ])(
    "rejects ambiguous markers in %s before writing any file (%j)",
    async (file, markers) => {
      const root = project();
      const files = {
        "AGENTS.md": "# Team rules\n",
        "CLAUDE.md": "# Project rules\n",
        ".github/copilot-instructions.md": "# Copilot rules\n",
        [file]: markers.join("\r\nPreserve this instruction.\r\n"),
      };
      for (const [name, content] of Object.entries(files))
        write(root, name, content);
      const paths = [...Object.keys(files), "package.json"];
      const snapshot = () =>
        paths.map((name) => readFileSync(path.join(root, name)));
      const before = snapshot();
      for (const mode of [[], ["--check"]]) {
        const { code, log } = await salt(root, [
          "init",
          "--copilot",
          "--script",
          "typecheck",
          ...mode,
        ]);
        expect(code).toBe(2);
        expect(log[0]).toContain(`${file}: Found ambiguous Salt markers`);
        expect(snapshot()).toEqual(before);
      }
    },
  );

  it("sets up AGENTS.md with the check command and suggests --script", async () => {
    const root = project();
    const { code, log } = await salt(root, ["init", "--project", root]);
    expect(code).toBe(0);
    expect(readFileSync(path.join(root, "AGENTS.md"), "utf8")).toContain(
      "run `npx @salt-ds/cli check --changed` from this file's folder",
    );
    expect(log).toContain("Created AGENTS.md.");
    expect(log.at(-1)).toBe(
      "Use --script check:salt to create a dedicated check, or pass the name of an existing script to run Salt first.",
    );
  });

  it("runs the Salt check first and can create a dedicated check:salt script", async () => {
    const root = project();
    let result = await salt(root, [
      "init",
      "--project",
      root,
      "--script",
      "typecheck",
    ]);
    expect(result.code).toBe(0);
    expect(readManifest(root).scripts.typecheck).toBe(
      "salt-ds check --script-project && tsc --noEmit",
    );
    expect(result.log).toContain(
      "Updated the typecheck script to run salt-ds check.",
    );
    expect(result.log.at(-1)).toBe(
      "Add @salt-ds/cli to devDependencies so the typecheck script can run salt-ds, for example with npm install --save-dev @salt-ds/cli.",
    );

    result = await salt(root, [
      "init",
      "--project",
      root,
      "--script=typecheck",
      "--check",
    ]);
    expect(result.code).toBe(0);
    expect(result.log).toContain("The typecheck script runs salt-ds check.");
    expect(readManifest(root).scripts.typecheck).toBe(
      "salt-ds check --script-project && tsc --noEmit",
    );

    result = await salt(root, [
      "init",
      "--project",
      root,
      "--script",
      "check:salt",
    ]);
    expect(result.code).toBe(0);
    expect(readManifest(root).scripts).toEqual({
      typecheck: "salt-ds check --script-project && tsc --noEmit",
      "check:salt": "salt-ds check --script-project",
    });
  });

  it.each([
    { flags: ["--script="], option: "--script" },
    { flags: ["--script"], option: "--script" },
    { flags: ["--script", "--check"], option: "--script" },
    { flags: ["--project", "--script", "typecheck", "."], option: "--project" },
  ])(
    "rejects a missing value for $option in $flags before writing files",
    async ({ flags, option }) => {
      const root = project();
      const before = readManifest(root);
      const { code, log } = await salt(root, ["init", ...flags]);

      expect(code).toBe(2);
      expect(log[0]).toContain(`${option} requires a`);
      expect(readManifest(root)).toEqual(before);
      expect(existsSync(path.join(root, "AGENTS.md"))).toBe(false);
      expect(existsSync(path.join(root, "CLAUDE.md"))).toBe(false);
    },
  );

  it.each([{ flags: [] }, { flags: ["--check"] }])(
    "rejects a missing typecheck script with flags $flags without writing files",
    async ({ flags }) => {
      const root = project({ manifest: { name: "app" } });
      const { code, log } = await salt(root, [
        "init",
        "--script",
        "typecheck",
        ...flags,
      ]);
      expect(code).toBe(2);
      expect(log[0]).toContain("No existing typecheck script");
      expect(log[0]).toContain("--script check:salt");
      expect(readManifest(root).scripts).toBeUndefined();
      expect(existsSync(path.join(root, "AGENTS.md"))).toBe(false);
      expect(existsSync(path.join(root, "CLAUDE.md"))).toBe(false);
    },
  );

  it("checks the owning package and forwards npm flags and failures to the original script", async () => {
    const root = project({
      manifest: {
        name: "app",
        scripts: { typecheck: "cd tooling && node check.cjs" },
      },
    });
    write(
      root,
      "tooling/check.cjs",
      'console.log("original check ran", ...process.argv.slice(2));\n',
    );
    write(root, "src/app.css", ".a { padding: var(--salt-size-border); }\n");
    installCli(root);
    expect((await salt(root, ["init", "--script", "typecheck"])).code).toBe(0);
    const runScript = () =>
      spawnSync(
        process.platform === "win32" ? "npm.cmd" : "npm",
        ["run", "--silent", "typecheck", "--", "--fix"],
        {
          cwd: root,
          encoding: "utf8",
          shell: process.platform === "win32",
          timeout: 10_000,
        },
      );

    let result = runScript();
    expect(result.error).toBeUndefined();
    expect(result.stdout.replaceAll("\\", "/")).toContain(
      "src/app.css:1:19: error deprecated-token",
    );
    expect(result.status).toBe(1);

    write(root, "src/app.css", ".a { padding: var(--salt-size-fixed-100); }\n");
    result = runScript();
    expect(result.stdout).toContain("original check ran --fix");
    expect(result.stdout).toContain("checked 2 files: 0 errors, 0 warnings");
    expect(result.status).toBe(0);

    write(root, "tooling/check.cjs", "process.exit(7);\n");
    result = runScript();
    expect(result.status).toBe(7);
  });

  it.each(["salt-ds check", "salt-ds check --script-project"])(
    "moves a generated %s suffix without replacing explicit check scopes",
    async (suffix) => {
      const root = project({
        manifest: {
          name: "app",
          scripts: { typecheck: `cd tooling && node check.cjs && ${suffix}` },
        },
      });
      await salt(root, ["init"]);
      expect(
        (await salt(root, ["init", "--script", "typecheck", "--check"])).code,
      ).toBe(1);
      expect(readManifest(root).scripts.typecheck).toBe(
        `cd tooling && node check.cjs && ${suffix}`,
      );
      expect((await salt(root, ["init", "--script", "typecheck"])).code).toBe(
        0,
      );
      expect(readManifest(root).scripts.typecheck).toBe(
        "salt-ds check --script-project && cd tooling && node check.cjs",
      );

      const explicit = "eslint . && salt-ds check --project apps/web";
      write(root, "package.json", { name: "app", scripts: { lint: explicit } });
      expect((await salt(root, ["init", "--script", "lint"])).code).toBe(0);
      expect(readManifest(root).scripts.lint).toBe(explicit);
    },
  );

  it.each([
    'echo "salt-ds check" && eslint .',
    'echo "first && salt-ds check" && eslint .',
  ])(
    "does not treat a mention of the check as an invocation: %s",
    async (lint) => {
      const root = project({ manifest: { name: "app", scripts: { lint } } });
      await salt(root, ["init"]);
      const check = await salt(root, ["init", "--script", "lint", "--check"]);
      expect(check.code).toBe(1);
      expect(readManifest(root).scripts.lint).toBe(lint);

      expect((await salt(root, ["init", "--script", "lint"])).code).toBe(0);
      expect(readManifest(root).scripts.lint).toBe(
        `salt-ds check --script-project && ${lint}`,
      );
      expect(
        (await salt(root, ["init", "--script", "lint", "--check"])).code,
      ).toBe(0);
    },
  );

  it("leaves compound scripts alone and offers a dedicated check", async () => {
    const lint = "eslint . || echo lint failed";
    const root = project({ manifest: { name: "app", scripts: { lint } } });
    const result = await salt(root, ["init", "--script", "lint"]);
    expect(result.code).toBe(2);
    expect(result.log[0]).toContain("--script check:salt");
    expect(readManifest(root).scripts.lint).toBe(lint);
    expect(existsSync(path.join(root, "AGENTS.md"))).toBe(false);
  });

  it("recognises a script that already runs the check through npx", async () => {
    for (const lint of [
      "npx @salt-ds/cli check --changed",
      "eslint . && npx @salt-ds/cli@1.0.0 check",
    ]) {
      const root = project({ manifest: { name: "app", scripts: { lint } } });
      for (const extra of [[], ["--check"]]) {
        const result = await salt(root, [
          "init",
          "--project",
          root,
          "--script",
          "lint",
          ...extra,
        ]);
        expect(result.code).toBe(0);
        expect(result.log).toContain("The lint script runs salt-ds check.");
      }
      expect(readManifest(root).scripts.lint).toBe(lint);
    }
  });

  it("writes nothing when --script's package.json is missing or broken", async () => {
    const root = project();
    writeFileSync(path.join(root, "package.json"), "{ not json");
    const { code, log } = await salt(root, [
      "init",
      "--project",
      root,
      "--script",
      "typecheck",
    ]);
    expect(code).toBe(2);
    expect(log[0]).toMatch(/^salt-ds: Cannot read .*package\.json: /);
    expect(existsSync(path.join(root, "AGENTS.md"))).toBe(false);
    expect(existsSync(path.join(root, "CLAUDE.md"))).toBe(false);
  });

  it("reports a script that needs the check with --check, without changing it", async () => {
    const root = project({
      manifest: { name: "app", devDependencies: { "@salt-ds/cli": "^0.1.0" } },
    });
    await salt(root, ["init", "--project", root]);
    const { code, log } = await salt(root, [
      "init",
      "--project",
      root,
      "--check",
      "--script",
      "check:salt",
    ]);
    expect(code).toBe(1);
    expect(log).toContain("The check:salt script needs to run salt-ds check.");
    expect(readManifest(root).scripts).toBeUndefined();
  });

  it("keeps the package.json's indentation and line endings", async () => {
    const root = project();
    writeFileSync(
      path.join(root, "package.json"),
      '{\r\n\t"name": "app",\r\n\t"devDependencies": { "@salt-ds/cli": "^0.1.0" }\r\n}\r\n',
    );
    const { log } = await salt(root, [
      "init",
      "--project",
      root,
      "--no-claude",
      "--script",
      "check:salt",
    ]);
    expect(readFileSync(path.join(root, "package.json"), "utf8")).toBe(
      '{\r\n\t"name": "app",\r\n\t"devDependencies": {\r\n\t\t"@salt-ds/cli": "^0.1.0"\r\n\t},\r\n\t"scripts": {\r\n\t\t"check:salt": "salt-ds check --script-project"\r\n\t}\r\n}\r\n',
    );
    expect(log.at(-1)).toBe(
      "Added the check:salt script to run salt-ds check.",
    );
  });

  it("doesn't report a bug in init as a usage error", async () => {
    vi.resetModules();
    vi.doMock("../lib/agents-md.mjs", () => ({
      run: () => {
        throw new TypeError("Cannot read properties of undefined");
      },
    }));
    try {
      const { run: runWithBug } = await import("../lib/cli.mjs");
      await expect(
        runWithBug(["init"], { cwd: project(), log: () => {} }),
      ).rejects.toThrow(TypeError);
    } finally {
      vi.doUnmock("../lib/agents-md.mjs");
      vi.resetModules();
    }
  });
});

describe("salt-ds check", () => {
  it("rejects missing or invalid script project context without falling back to cwd", async () => {
    const root = project();
    write(root, "src/app.css", ".a { padding: var(--salt-size-fixed-100); }\n");
    for (const manifest of [
      undefined,
      "package.json",
      root,
      path.join(root, "missing/package.json"),
    ]) {
      vi.stubEnv("npm_package_json", manifest);
      const { code, log } = await salt(root, ["check", "--script-project"]);
      expect(code).toBe(2);
      expect(log[0]).toContain("--script-project");
      expect(log.join("\n")).not.toContain("checked ");
    }
    vi.stubEnv("npm_package_json", path.join(root, "package.json"));
    expect(
      (await salt(root, ["check", "--script-project", "--project", root])).code,
    ).toBe(2);
    expect((await salt(root, ["check", "--script-project"])).code).toBe(0);
  });

  it.each([
    ["TypeScript 6", "typescript", true],
    ["TypeScript 7", "@typescript/native", false],
    ["no TypeScript", undefined, false],
  ])(
    "reports the available checks as JSON with %s",
    (_, dependency, canCheckProps) => {
      const root = project();
      installCli(root);
      const require = createRequire(import.meta.url);
      if (dependency)
        symlinkSync(
          path.dirname(require.resolve(`${dependency}/package.json`)),
          path.join(root, "node_modules/typescript"),
          "junction",
        );
      write(
        root,
        "src/button.tsx",
        `import { Button } from "@salt-ds/core";
      export const App = () => <Button variant="cta" style={{padding:"var(--salt-size-border)"}} />;`,
      );
      const result = spawnSync(
        process.execPath,
        ["node_modules/@salt-ds/cli/bin/salt-ds.mjs", "check", "src", "--json"],
        { cwd: root, encoding: "utf8" },
      );
      expect(result.stderr).toBe("");
      expect(result.status).toBe(1);
      expect(JSON.parse(result.stdout)).toMatchObject({
        errors: canCheckProps ? 2 : 1,
        problems: canCheckProps
          ? [{ rule: "deprecated-prop" }, { rule: "deprecated-token" }]
          : [{ rule: "deprecated-token" }],
        notices: canCheckProps
          ? []
          : [expect.stringContaining("prop and part checks are skipped")],
      });
    },
  );

  it("checks the application against the installed packages' data", async () => {
    const root = project();
    write(root, "src/app.css", ".a { padding: var(--salt-size-border); }\n");
    const { code, log } = await salt(root, ["check", "src"]);
    expect(code).toBe(1);
    expect(log).toEqual([
      "salt-check: TypeScript isn't installed for this application, so prop and part checks are skipped.",
      "src/app.css:1:19: error deprecated-token: --salt-size-border is deprecated; use --salt-size-fixed-100 instead. See node_modules/@salt-ds/theme/docs/tokens.md.",
      "salt-check: checked 1 file: 1 error, 0 warnings.",
    ]);
  });
});

describe("salt-ds", () => {
  it("explains what's missing without Salt docs, and falls back for Salt without check data", async () => {
    const empty = mkdtempSync(path.join(tmpdir(), "salt-ds-cli-test-"));
    roots.push(empty);
    const init = await salt(empty, ["init"]);
    expect(init.code).toBe(2);
    expect(init.log[0]).toMatch(
      /^salt-ds: No installed Salt documentation found/,
    );
    const check = await salt(empty, ["check"]);
    expect(check.code).toBe(2);
    expect(check.log[0]).toMatch(
      /^salt-check: No installed Salt packages with agent docs found/,
    );

    // Older Salt with docs but no check data: the manual checks instead.
    const older = project({ withCheckData: false });
    expect((await salt(older, ["init"])).code).toBe(0);
    expect(readFileSync(path.join(older, "AGENTS.md"), "utf8")).toContain(
      "check each Salt prop against its component page's props table",
    );
  });

  it("prints help, its version, and rejects unknown commands", async () => {
    const root = project();
    expect((await salt(root, ["--help"])).code).toBe(0);
    expect((await salt(root, [])).code).toBe(2);
    expect((await salt(root, ["--version"])).log).toEqual(["0.0.0"]);
    const unknown = await salt(root, ["deploy"]);
    expect(unknown.code).toBe(2);
    expect(unknown.log[0]).toMatch(/^salt-ds: Unknown command: deploy/);
    const initHelp = await salt(root, ["init", "--help"]);
    expect(initHelp.log[0]).toContain("Usage: salt-ds init");
    expect(initHelp.log[0]).toContain("--script <name>");
    const checkHelp = await salt(root, ["check", "--help"]);
    expect(checkHelp.log[0]).toContain("Usage: salt-ds check");
  });
});
