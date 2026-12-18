import assert from "node:assert/strict";
import path from "node:path";
import { reactVersion } from "./runtime.mjs";

const nonempty = (value) =>
  typeof value === "string" && value.trim().length > 0;

export function validateCriteria(criteria) {
  const {
    task,
    base,
    file,
    target,
    preserve,
    message,
    questions,
    appRequired,
  } = criteria;
  assert.ok(
    [task, base, file, target, preserve, message].every(nonempty),
    "Incomplete criteria",
  );
  assert.match(base, /^[a-f0-9]{40}$/);
  assert.match(
    file,
    /^packages\/[\w-]+\/src\/__tests__\/(?:[\w-]+\/)*[\w.-]+(?:\.spec\.ts|\.browser\.test\.tsx)$/,
  );
  assert.notEqual(target, preserve, "Choose a distinct adjacent behaviour");
  assert.equal(typeof appRequired, "boolean");
  assert.ok(Array.isArray(questions) && questions.every(nonempty));
  const { environment } = criteria;
  if (environment === undefined) return;
  assert.ok(
    file.endsWith(".browser.test.tsx"),
    "Only component tasks support environment requirements",
  );
  assert.ok(
    environment &&
      ["chromium", "firefox", "webkit"].includes(environment.browser),
    "Choose chromium, firefox or webkit",
  );
  const { browser, react, app } = environment;
  assert.ok(
    typeof react === "string" && reactVersion.test(react),
    "Supply an exact React version",
  );
  if (appRequired) {
    assert.ok(
      typeof app?.name === "string" && app.name.trim(),
      "Name the required app",
    );
    assert.ok(
      typeof app.route === "string" && /^\/(?!\/)/.test(app.route),
      "Supply an app route",
    );
  }
  assert.deepEqual(
    environment,
    {
      browser,
      react,
      ...(appRequired && { app: { name: app.name, route: app.route } }),
    },
    "Unexpected environment field or conflicting app requirement",
  );
}

export const testName = (test) =>
  [...test.ancestorTitles, test.title].join(" > ");

export function verifyAssignedTests(criteria, files, results) {
  for (const [file, required] of [
    [criteria.file, criteria.target],
    [criteria.preserveFile ?? criteria.file, criteria.preserve],
  ]) {
    assert.ok(files.includes(file), `Unverified file: ${file}. Try --full.`);
    const tests = results
      .flatMap((r) => r.testResults)
      .filter((s) => s.name === path.resolve(file))
      .flatMap((s) => s.assertionResults)
      .filter((t) => testName(t) === required);
    assert.deepEqual(
      tests.map((t) => t.status),
      ["passed"],
      `Missing or failed: ${required}`,
    );
  }
}
