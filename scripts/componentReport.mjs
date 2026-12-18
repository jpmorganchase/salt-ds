// Keep Jira keys portable across installations. Numeric references retain the
// original Salt GitHub shorthand used by the regression command.
export function issueReference(id) {
  if (id == null) return;
  if (typeof id === "string" && /^[A-Z][A-Z0-9_]*-[1-9]\d*$/.test(id)) {
    return id;
  }
  if (
    (typeof id === "number" || typeof id === "string") &&
    /^[1-9]\d*$/.test(String(id))
  ) {
    return `https://github.com/jpmorganchase/salt-ds/issues/${id}`;
  }
  throw new Error("Expected a Jira key or a Salt GitHub issue number.");
}

// Jira Server can return plain text. Jira Cloud uses Atlassian Document Format.
// Only read text nodes, never links, attachment metadata or embedded commands.
function descriptionText(node) {
  if (typeof node === "string") return node;
  if (node?.type === "text" && typeof node.text === "string") return node.text;
  return Array.isArray(node?.content)
    ? node.content.map(descriptionText).join(" ")
    : "";
}

function parseReport(input) {
  const text = input.trim();
  if (!text) throw new Error("The report is empty.");
  if (!text.startsWith("{")) {
    const [title, ...body] = text.split(/\r?\n/);
    const prefix = title.match(/^\[?([A-Z][A-Z0-9_]*-[1-9]\d*)\]?(?:\s|:|$)/);
    return {
      issue: prefix?.[1],
      title: title.slice(prefix?.[0].length ?? 0),
      body: body.join(" "),
    };
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("Invalid JSON. Supply one issue or a plain text report.");
  }
  const title = data.fields?.summary ?? data.title;
  if (typeof title !== "string" || !title.trim()) {
    throw new Error("Expected one Jira fields.summary or GitHub title.");
  }
  // A number on another repository must not turn into a Salt issue link.
  const url = data.html_url ?? data.url;
  const reference = issueReference(data.fields ? data.key : data.number);
  const saltIssue =
    !url ||
    url === reference ||
    url ===
      `https://api.github.com/repos/jpmorganchase/salt-ds/issues/${data.number}`;
  return {
    issue: data.fields || saltIssue ? reference : undefined,
    title,
    body: descriptionText(data.fields?.description ?? data.body),
  };
}

function words(text) {
  return (
    text
      .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
      .toLowerCase()
      .match(/[a-z0-9]+/g) ?? []
  );
}

// Join adjacent whole words so "DropDown", "drop-down" and "dropdown"
// match the same component, without matching "tab" inside "table".
function mentions(tokens, component) {
  const name = component.join("");
  return tokens.some((token, start) => {
    if (!name.startsWith(token)) return false;
    let phrase = token;
    for (
      let i = start + 1;
      i < tokens.length && phrase.length < name.length;
      i++
    ) {
      phrase += tokens[i];
    }
    return phrase === name;
  });
}

function rankTestFiles({ title, body }, files) {
  const heading = words(title);
  const text = [...heading, ...words(body)];
  const hints = new Set(text);
  if (
    ["arrow", "tab", "enter", "escape", "key", "focus"].some((key) =>
      hints.has(key),
    )
  )
    hints.add("keyboard");
  if (hints.has("a11y")) hints.add("accessibility");
  if (hints.has("accessibility")) hints.add("a11y");

  const matches = [];
  for (const file of files) {
    const parts = file.split("/");
    const name = words(parts.at(-1).replace(/\.browser\.test\.tsx$/, ""));
    // Most tests live in a component directory. Some packages, including
    // icons and countries, keep their tests directly under __e2e__.
    const component =
      parts.length > 6
        ? words(parts[5])
        : name.filter((word) => word !== "accessibility");
    if (!mentions(text, component) && !mentions(text, name)) continue;
    const extra = name.filter((word) => !component.includes(word));
    const matched = extra.filter((word) => hints.has(word)).length;
    matches.push({
      file,
      inTitle: Number(mentions(heading, component) || mentions(heading, name)),
      specificity: component.length,
      packageMatch: Number(mentions(text, words(parts[1]))),
      matched,
      missing: extra.length - matched,
    });
  }
  return matches
    .sort(
      (a, b) =>
        b.inTitle - a.inTitle ||
        b.specificity - a.specificity ||
        b.packageMatch - a.packageMatch ||
        b.matched - a.matched ||
        a.missing - b.missing ||
        a.file.localeCompare(b.file, "en"),
    )
    .map(({ file }) => file);
}

// Keep the report body out of the result, even when there are no matches.
export function triageReport(input, files) {
  const report = parseReport(input);
  return {
    issue: report.issue,
    candidates: rankTestFiles(report, files).map((file, index) => ({
      number: index + 1,
      file,
    })),
  };
}
