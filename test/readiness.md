# Check a component fix before handover

Use the checker from a trusted Salt checkout, with the clean candidate as the working directory. The operator runs the regression and local gate, inspects their outputs and seals them before the writer can change them. Keep the current criteria, the returned digest and any external decisions outside the writer's control. The checker works offline. It cannot authenticate people or establish the origin of files supplied at sealing time.

## Set the criteria

Save the expected behaviour, a different behaviour to preserve and the exact merge base before verification. Use a Jira key, a local key such as `DEMO-421` or a numeric Salt issue ID as a string. The two names use Vitest's full test titles. Add `preserveFile` if the adjacent check is in another browser suite. List unresolved product questions in `questions`.

```json
{
  "task": "DEMO-421",
  "base": "404d97fb08ec48d46e4aa2d278a198f73e126d31",
  "file": "packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx",
  "target": "Given a MegaMenu > when menu is open > ArrowRight on an open trigger skips inert content before the next trigger",
  "message": "Focus should move directly to Services",
  "preserve": "Given a MegaMenu > when menu is open > Shift+Tab on an open trigger closes the panel and moves to the previous trigger",
  "appRequired": true,
  "questions": []
}
```

## Require a specific environment

For a browser-specific defect, add `"environment": { "browser": "webkit", "react": "18.3.1" }` to the assignment before the first attempt. Choose one Playwright engine (`chromium`, `firefox` or `webkit`) and the exact React version. WebKit on Linux does not establish Safari behavior on macOS. Older assignments without this field retain their existing scope.

Use the [Rating assignment](./tasks/rating-webkit.json) in a fresh clone with dependencies and the requested browser available locally.

```sh
node scripts/task.mjs start test/tasks/rating-webkit.json
node scripts/task.mjs run 7126 1
node scripts/task.mjs status 7126
```

The runner checks prerequisites before spending an attempt. After replay, follow the command in `next`. For this example it runs `node scripts/verify.mjs --criteria test/tasks/rating-webkit.json`. The criteria supply the task, base and browser for the local gate. Add `--plan` for a clone-only preview. Both replay phases and the passing assertions in the gate must report the required browser and React version. The target and preserved test must each pass exactly once. Seal the resulting reports as below, using the absolute criteria path from status.

### Consumer app observations

For an environment-specific assignment with `appRequired` set to `true`, include `"app": { "name": "Orders", "route": "/orders" }` inside `environment`. The app stays pending until a trusted maintainer reviews the observation and supplies an `app` decision with `status` set to `pass`, `evidence` pointing to a local JSON summary and `digest` containing the SHA-256 of that file. A link alone cannot satisfy this check.

The observer records the deployed Salt source revision actually loaded by the app, the runtime, and a sibling log, PNG screenshot or ZIP trace. Copy `task`, `base`, `head` and `criteriaDigest` from the sealed record. For example, the summary for a WebKit run could look like this.

```json
{
  "version": 1,
  "task": "DEMO-421",
  "base": "<base commit>",
  "head": "<candidate commit>",
  "criteriaDigest": "<SHA-256 of criteria bytes>",
  "loadedSaltSha": "<observed Salt source commit>",
  "runtime": { "browser": "webkit", "react": "18.3.1" },
  "app": { "name": "Orders", "route": "/orders" },
  "status": "pass",
  "artifact": { "file": "focus.log", "sha256": "<SHA-256 of log bytes>" }
}
```

The checker verifies identities and hashes on each check. The maintainer must verify who ran the app, how the loaded revision was established and whether the artifact demonstrates the required behaviors. The [Table Variants pilot](#table-variants-pilot) retains its own stricter journey checks.

## Seal and check

For assignments without a required environment, run [the regression replay](../CONTRIBUTING.md#verify-a-component-regression) and local checks on the clean candidate with the same installed React version. Include the task key on **both** commands.

```sh
yarn test:components:regression 404d97fb08 packages/core/src/__tests__/__e2e__/mega-menu/mega-menu-keyboard-navigation.browser.test.tsx 'skips inert content before the next trigger' 'Focus should move directly to Services' DEMO-421
yarn verify --base 404d97fb08 --task DEMO-421
```

Use `--full` if the selected browser files omit the adjacent behaviour. Supply the paths printed for those specific runs. Keep the record in a private location or the ignored `.verification` directory.

```sh
checker=/trusted/salt-ds/scripts/verify/readiness.mjs
criteria=/private/criteria.json
record=.verification/demo-421.json
digest=$(node "$checker" seal "$criteria" .verification/run-XXXXXX/report.json .vitest/r-XXXXXX/summary.json "$record")
node "$checker" check "$criteria" "$record" "$digest"
```

The seal command creates a new record and prints its SHA-256. Keep that exact digest independently. The check command revalidates the candidate, criteria, test file, replay reports, traces, local checks, logs and browser reports in the same checkout. A changed candidate, test, base or set of criteria needs a fresh verification and seal.

A successful local run still returns a nonzero check while CI, app evidence or required independent verification review is pending. A product question keeps the result at `awaiting human`. Resolve it in the criteria and rerun. Invalid evidence raises an error.

A trusted maintainer may supply a separate decision file as the last argument of `check` after verifying external signals for the sealed revisions. Use the full digest and references to actual evidence. Include `app` when required and `verificationReview` when the checker identifies verification changes.

```json
{
  "digest": "<externally retained SHA-256>",
  "ci": { "status": "pass", "evidence": "<CI run>" },
  "app": { "status": "pass", "evidence": "<app replay>" },
  "verificationReview": {
    "status": "approved",
    "evidence": "<independent review>"
  }
}
```

Only `ready for review` exits zero on check. Acceptance, merge and release remain human decisions.

## Table Variants pilot

[DEMO-910](./journeys/README.md) opts into a specific app and an independent keyboard probe with [pinned criteria](./tasks/table-variants.json). The decision file still uses the operator's retained component digest at the top level. For this task, use the `app` and `probe` objects printed by the journey commands after independent verification. Each needs `status` set to `pass`, the `evidence` path to its summary and that run's retained `digest`. Rechecking validates both roles against the same candidate. A probe cannot replace `verificationReview`. Use the original checkout and keep the evidence directories intact.
