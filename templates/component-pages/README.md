# How to use the component page MDX template

Follow these steps to add a new component page to the Salt website.

## 1. Getting started

Copy the [`component-name/`](./component-name/) folder into the [`site/docs/components/` directory](../../site/docs/components/) and rename it to your component's name in kebab case. For example `form-field/`.

- 💡 **Tip:** If you are using GitHub's website to edit component docs, you can press the <kbd>.</kbd> key to launch a version of VS Code in your browser and copy the directory via that.

Read the [Salt content style guide](../../content-style-guide.md) to ensure your writing maintains consistency with other documentation.

## 2. Index.mdx

Fill in the `index.mdx` file's frontmatter.

### Description

Describe what the component is and how users interact with it. The description appears above every tab. Make the first sentence clear on its own. Add a second sentence if it explains a useful behavior or distinction. Save recommendations and alternatives for the usage page.

Wrap the description in double quotes. Use Pascal case and backticks for component names.

> `ComboBox` combines an editable text field with a list of options. Your application controls which options appear as users type.

### sourceCodeUrl

Provide the URL to the relevant directory that contains the main source code for this component.

### Package name

Provide the name of the NPM package that contains this component, e.g. "@salt-ds/core."

### alsoKnownAs

List synonymous names that someone might use when searching for this component. Use sentence case. List them in alphabetical order.

### relatedComponents

List other, similar components with the relationship "similarTo." List other components that this component uses with the relationship "contains." As with alsoKnownAs, use sentence case and order them alphabetically.

### relatedPatterns

Add any related patterns here. Include patterns that the reader of the component document would likely want to access. Don't include a pattern just because it uses the component. A reader of the `Card` documentation would likely want to read more about the selectable card pattern, but it's less relevant for the `GridLayout` documentation reader even though the pattern also uses this component.

Patterns must already be published on the Salt site. Use the exact title of the pattern, in quotation marks, with each pattern separated by a comma. Delete this line if there are no related patterns.

### stickerSheet

Link to a Figma stickersheet where applicable.

## 3. Usage.mdx

### Using the component

Change the header title to "Using the components" where applicable.

Explain a decision the reader needs to make before using the component. If the description and the sections below already cover it, leave this introduction empty and keep the header for navigation.

### When to use/when not to use

These are H3 headers that sit underneath the "using the component" header and text (if present).

Describe the situations where the choice matters. Name the closest alternative, link to it and explain which requirement changes the recommendation. A useful comparison can be short. For example, `ListBox` keeps choices visible while `Dropdown` shows them in a popup.

Use a bullet for each distinct case. Skip artificial pairs of opposites and link to shared guidance for longer comparisons.

### Further usage headers

If you have further general usage guidance that doesn't fit in the introductory section, add extra H3s below the when to use/when not to use headers.

### Import

Introduce with the text "To import `[ComponentName]` from the [core/lab/other] Salt package, use:"

- When there are two components: "To import `[Component1]` and `[Component2]` from the [core/lab/other] Salt package, use:"
- When there are three or more components: "To import `[Component1]` and related components from the [core/lab/other] Salt package, use:"

Format import commands with "\```js".

### Props

Props tables are automatically generated using the `PropsTable` component.

```js
<PropsTable packageName="core" componentName="ComponentName" />
```

If there are two or more components, use an H3 header with the name of the component above each props table. Use back ticks and Pascal case for the header. Use the name of the component as it appears in code.

### Content

Provide content-related guidance if applicable. This could include label text for a button component, or list item length for a dropdown. Remove the section if it's blank.

### References

Include any third-party links that may be relevant here, such as W3C guidance. Use bullet points, unless there is only one.

## 4. Examples.mdx

Follow the structure as outlined in the template for examples. Each example needs a corresponding live preview.

Write header titles in sentence case as always.

Give each example one purpose. Start with the behavior it demonstrates. For an interaction, give readers something to try and tell them what to expect. A visual variant may only need a heading.

Separate a basic example from a longer workflow. For example, show how `valueToString` displays a label for an object before showing how a form submits its ID. Keep the code for each example complete enough to copy.

Use a "Best practices" H3 for tips specific to the example. Link to the usage page for broader recommendations. Check the example against the [task review](../../content-style-guide.md#review-a-page-against-a-task).

Use bullet points for each tip. Don't use any bullet points if there is only one tip.

## 5. Accessibility.mdx

Under the best practices header, write general accessibility tips that the user should know. Refer to third-party sources and guidance where applicable.

Add keyboard interactions underneath the relevant template header. Use the component structure as outlined in the template to produce a table of key combinations. See [the style guide](../../content-style-guide.md) for detailed information on how to refer to given keys.

Use bullet points unless there is only one point in every row. If the combination refers to a single key, use the name of the key in the explanation. If it's a combination or there are multiple possible keys, refer to the combination with "this action."

Place modifier keys, such as Shift, before other keys in a combination.

Use + to separate keys within a combination. Add a space to either side of +.

Use / to separate alternative keys or key combinations. Add a space to either side of /.
