import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execa } from "execa";
import { expect, it } from "vitest";
import { gitFixture } from "./gitFixture.mjs";

const cli = fileURLToPath(new URL("../task.mjs", import.meta.url));
const task = "LOCAL-902";
const file =
  "packages/core/src/__tests__/__e2e__/example/example.browser.test.tsx";

async function fixture(onTestFinished) {
  const repo = await gitFixture(onTestFinished);
  const { cwd, commit, write, opts } = repo;
  write(".gitignore", ".verification/\n");
  mkdirSync(path.join(cwd, path.dirname(file)), { recursive: true });
  write(file, "example");
  const criteria = {
    task,
    base: await commit(),
    file,
    target: "Example > fails",
    preserve: "Example > works",
    message: "specific failure",
    appRequired: false,
    questions: [],
  };
  mkdirSync(path.join(cwd, ".verification"));
  const input = ".verification/taskspec.json";
  const save = (data) => write(input, JSON.stringify(data));
  save(criteria);
  const spec = path.join(cwd, input);
  // Every call starts with no previous process state or conversation.
  const client =
    (cwd) =>
    async (...args) => {
      const command = [cli, ...args.map(String)];
      const { stdout } = await execa(process.execPath, command, {
        ...opts,
        cwd,
      });
      return JSON.parse(stdout);
    };
  return { ...repo, criteria, spec, save, client, run: client(cwd) };
}

it("admits a single writer and passes a paused task to another worktree", async ({
  onTestFinished,
}) => {
  const { cwd, git, spec, criteria, client, run } =
    await fixture(onTestFinished);
  const other = path.join(cwd, ".verification/handoff");
  await git("worktree", "add", "--detach", other, "HEAD");
  const next = client(other);
  const starts = await Promise.allSettled([
    run("start", spec),
    run("start", spec),
  ]);
  expect(starts.map((result) => result.status).sort()).toEqual([
    "fulfilled",
    "rejected",
  ]);
  const active = await run("status", task);
  expect(active).toMatchObject({ task, phase: "reproducing", criteria });
  await expect(next("start", spec)).rejects.toThrow(/already started/i);

  const paused = await run("pause", task, active.revision, "Hand over");
  expect(paused.phase).toBe("paused");
  const handoff = await next("status", task);
  expect(handoff).toMatchObject({
    revision: paused.revision,
    note: "Hand over",
    next: ["node", "scripts/task.mjs", "resume", task, String(paused.revision)],
    criteria,
  });
  const resumed = await next(...handoff.next.slice(2));
  expect(resumed.phase).toBe("reproducing");
  expect(resumed.revision).toBeGreaterThan(paused.revision);
  await expect(
    run("pause", task, resumed.revision, "Old writer"),
  ).rejects.toThrow(/worktree/i);
  await expect(next("cancel", task, paused.revision, "stale")).rejects.toThrow(
    /stale revision/i,
  );
  await expect(next("approve", task, resumed.revision)).rejects.toThrow(
    /usage/i,
  );
  const cancelled = await next("cancel", task, resumed.revision, "Withdrawn");
  expect(cancelled.phase).toBe("cancelled");
  await expect(next("resume", task, cancelled.revision)).rejects.toThrow(
    /cancelled/i,
  );
  expect((await run("status", task)).phase).toBe("cancelled");
}, 20000);

it("rejects unsupported or contradictory runtime requirements before creating a journal", async ({
  onTestFinished,
}) => {
  const { spec, save, criteria, run } = await fixture(onTestFinished);
  const environment = { browser: "webkit", react: "18.3.1" };
  for (const patch of [
    { environment: null },
    { environment: { ...environment, browser: "safari" } },
    { environment: { ...environment, react: "latest" } },
    { environment: { ...environment, app: { name: "Orders", route: "/" } } },
    { environment: { ...environment, extra: true } },
    { environment, appRequired: true },
    { environment, file: "packages/core/src/__tests__/unit.spec.ts" },
  ]) {
    save({ ...criteria, ...patch });
    await expect(run("start", spec)).rejects.toThrow();
  }
  save({ ...criteria, environment });
  expect((await run("start", spec)).revision).toBe(1);
}, 20000);

it("keeps the repair budget intact when React differs from the task", async ({
  onTestFinished,
}) => {
  const { spec, save, criteria, run, cwd, write, commit } =
    await fixture(onTestFinished);
  save({ ...criteria, environment: { browser: "webkit", react: "19.1.1" } });
  const start = await run("start", spec);
  mkdirSync(path.join(cwd, "node_modules/react"), { recursive: true });
  write(
    "node_modules/react/package.json",
    JSON.stringify({ version: "18.3.1" }),
  );
  write(".gitignore", ".verification/\nnode_modules/\n");
  await commit();
  await expect(run("run", task, start.revision)).rejects.toThrow(
    /requires React 19.1.1, installed 18.3.1/,
  );
  expect(await run("status", task)).toMatchObject({
    revision: start.revision,
    attempts: [],
    remaining: 3,
  });
});

it("refuses changed criteria before launching the replay", async ({
  onTestFinished,
}) => {
  const { spec, save, criteria, run, write, commit } =
    await fixture(onTestFinished);
  const { revision } = await run("start", spec);
  write("candidate.ts", "candidate");
  await commit();
  save({ ...criteria, target: "Example > easier" });
  await expect(run("run", task, revision)).rejects.toThrow(
    /criteria|digest mismatch/i,
  );
}, 20000);

it("refreshes a resolved assignment without overwriting its earlier revision", async ({
  onTestFinished,
}) => {
  const { spec, save, criteria, run } = await fixture(onTestFinished);
  save({ ...criteria, questions: ["Which option should receive focus?"] });
  const blocked = await run("start", spec);
  expect(blocked.phase).toBe("awaiting human");
  await expect(run("run", task, blocked.revision)).rejects.toThrow(
    /cannot advance/,
  );
  save(criteria);
  const refreshed = await run("refresh", task, blocked.revision);
  expect(refreshed.phase).toBe("reproducing");
  expect(refreshed.criteriaDigest).not.toBe(blocked.criteriaDigest);
  await expect(
    run("pause", task, blocked.revision, "old assignment"),
  ).rejects.toThrow(/Stale/);
}, 15000);

it("bounds both recovery on the same commit and repairs on new commits", async ({
  onTestFinished,
}) => {
  const { spec, save, criteria, run, write, commit } =
    await fixture(onTestFinished);
  // A missing tracked unit spec fails closed before starting a test process.
  save({ ...criteria, file: "packages/core/src/__tests__/missing.spec.ts" });
  let current = await run("start", spec);
  async function fail() {
    await expect(run("run", task, current.revision)).rejects.toThrow();
    current = await run("status", task);
  }
  for (let i = 1; i <= 3; i++) {
    write("candidate.ts", String(i));
    await commit();
    await fail();
    expect(current.remaining).toBe(3 - i);
    if (i === 1) {
      await fail();
      expect(current.phase).toBe("repairing");
      expect(current.remaining).toBe(2);
      await expect(run("run", task, current.revision)).rejects.toThrow(
        /retry exhausted/,
      );
    }
  }
  expect(current.phase).toBe("blocked");
  write("candidate.ts", "fourth");
  await commit();
  await expect(run("run", task, current.revision)).rejects.toThrow(
    /cannot advance/,
  );
}, 30000);
