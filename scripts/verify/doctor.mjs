import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { browserLaunchOptions } from "../../test/browser/launch.mjs";

const project = fileURLToPath(new URL("../../", import.meta.url));

function pass(id, message) {
  return { id, status: "pass", message };
}

function problem(id, message, remedy, status = "fail") {
  return { id, status, message, remedy };
}

function yarnCheck(root, pin) {
  // Do not invoke Corepack, which can download Yarn even for --version.
  const version = /^yarn@([\d.]+)$/.exec(pin)?.[1];
  const cli = `.yarn/releases/yarn-${version}.cjs`;
  const config = path.join(root, ".yarnrc.yml");
  const active = process.env.npm_config_user_agent?.match(/^yarn\/(\S+)/)?.[1];
  if (
    version &&
    (!active || active === version) &&
    fs.statSync(path.join(root, cli), { throwIfNoEntry: false })?.isFile() &&
    fs.existsSync(config) &&
    fs.readFileSync(config, "utf8").match(/^yarnPath:\s*(\S+)/m)?.[1] === cli
  ) {
    return pass("yarn", `${pin} via node ${cli}`);
  }
  return problem(
    "yarn",
    `Expected ${pin}${active ? `, running yarn@${active}` : ""}`,
    "Check packageManager, yarnPath and the CLI in .yarn/releases.",
  );
}

function buildProblem(dir, { typings, publishConfig }) {
  const outputs = [
    typings,
    publishConfig.main,
    publishConfig.module,
    ...Object.values(publishConfig.exports ?? {}).flatMap(Object.values),
  ];
  let oldest = Number.POSITIVE_INFINITY;
  for (const file of outputs.filter(Boolean)) {
    const output = fs.statSync(path.join(dir, file), { throwIfNoEntry: false });
    if (!output?.isFile()) return "missing";
    oldest = Math.min(oldest, output.mtimeMs);
  }
  // Component tests use source locally. Test-only edits never require a build.
  const sources = fs.globSync("src/**/*.{ts,tsx,css}", {
    cwd: dir,
    exclude: ["**/__tests__/**"],
  });
  if (
    sources.some((file) => fs.statSync(path.join(dir, file)).mtimeMs > oldest)
  ) {
    return "stale";
  }
}

export async function browserCheck(
  name = process.env.TEST_BROWSER ?? "chromium",
) {
  const id = "browser";
  if (!["chromium", "firefox", "webkit"].includes(name)) {
    return problem(
      id,
      `Unsupported TEST_BROWSER ${name}`,
      "Choose chromium, firefox or webkit.",
    );
  }
  try {
    const { isCI } = await import("ci-info");
    const playwright = await import("playwright");
    const options = browserLaunchOptions(name, isCI);
    const instance = await playwright[name].launch({
      ...options,
      headless: true,
      timeout: 10000,
    });
    const message = `${options?.executablePath ?? options?.channel ?? name} ${instance.version()}`;
    await instance.close();
    return pass(id, message);
  } catch (error) {
    return problem(
      id,
      error.message.split("\n")[0],
      error.code === "ERR_MODULE_NOT_FOUND"
        ? "Install workspace dependencies before testing the browser."
        : name === "chromium"
          ? "Provide Chrome or set SALT_CHROMIUM_EXECUTABLE to a local Chromium executable."
          : `Prepare the Playwright ${name} browser before going offline.`,
    );
  }
}

export async function diagnose({
  browser = false,
  build = false,
  root = project,
} = {}) {
  if (Number.parseInt(process.versions.node, 10) < 24) {
    return [problem("node", process.version, "Use Node.js 24 or later.")];
  }
  const manifest = (dir) =>
    JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  const repo = manifest(root);
  const missing = new Set();
  const outdated = [];
  const dirs = fs
    .globSync(
      repo.workspaces.map((pattern) => `${pattern}/package.json`),
      {
        cwd: root,
        exclude: ["**/node_modules/**", "**/.next/**"],
      },
    )
    .map((file) => path.dirname(file))
    .sort();
  for (const workspace of ["", ...dirs]) {
    const dir = path.join(root, workspace);
    const pkg = manifest(dir);
    for (const name of Object.keys({
      ...pkg.dependencies,
      ...pkg.devDependencies,
    })) {
      if (
        ![root, dir].some((base) =>
          fs.existsSync(path.join(base, "node_modules", name, "package.json")),
        )
      ) {
        missing.add(name);
      }
    }
    if (pkg.typings && pkg.publishConfig) {
      const reason = buildProblem(dir, pkg);
      if (reason) outdated.push(`${pkg.name} (${reason})`);
    }
  }
  const checks = [
    pass("node", process.version),
    yarnCheck(root, repo.packageManager),
    missing.size
      ? problem(
          "dependencies",
          `Missing ${[...missing].sort().slice(0, 8).join(", ")}${missing.size > 8 ? ` and ${missing.size - 8} more` : ""}`,
          "Run yarn install --immutable with a populated cache or network access.",
        )
      : pass("dependencies", "Workspace dependencies installed"),
    outdated.length
      ? problem(
          "build",
          outdated.join(", "),
          "Run yarn build before checking built packages.",
          build ? "fail" : "warn",
        )
      : pass("build", "Built entry points are up to date"),
  ];
  if (browser) checks.push(await browserCheck());
  return checks;
}

if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const args = process.argv.slice(2);
  if (args.some((arg) => !["--build", "--no-browser"].includes(arg))) {
    throw new Error(
      "Usage: node scripts/verify/doctor.mjs [--build] [--no-browser]",
    );
  }
  const checks = await diagnose({
    browser: !args.includes("--no-browser"),
    build: args.includes("--build"),
  });
  for (const { id, status, message, remedy } of checks) {
    console.log(`[${status}] ${id}  ${message}`);
    if (remedy) console.log(`  ${remedy}`);
    if (status === "fail") process.exitCode = 1;
  }
}
