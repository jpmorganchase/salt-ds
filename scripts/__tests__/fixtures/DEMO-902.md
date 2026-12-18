[DEMO-902] ToggleButtonGroup leaves the wrong button in the tab order

In an uncontrolled group with One (1) followed by Zero (0), focus the button
before the group. Activate Zero with a native click without moving focus.
Zero is announced as selected, but One is still the group's tab stop.

Tab should enter the group on Zero. Activating Zero must not steal focus.
If the selected button is disabled, Tab should still reach the first enabled
button.
