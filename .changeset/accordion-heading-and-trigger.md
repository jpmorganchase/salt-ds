---
"@salt-ds/core": minor
---

Added `AccordionHeading` to give an accordion item a native heading without adding default heading margins. Pick a level that matches the page hierarchy. Use `AccordionTrigger` for the button inside it. `AccordionTrigger` is an alias for `AccordionHeader`; existing usage, markup and refs are unchanged.

```tsx
<Accordion>
  <AccordionHeading level={3}>
    <AccordionTrigger>Payment details</AccordionTrigger>
  </AccordionHeading>
  <AccordionPanel>Payment options</AccordionPanel>
</Accordion>
```
