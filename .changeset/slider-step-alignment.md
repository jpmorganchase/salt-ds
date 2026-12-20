---
"@salt-ds/core": patch
---

Fixed `Slider` and `RangeSlider` so steps start at `min`. Submitted values, `aria-valuenow` and change callbacks now agree for offset ranges, rounded steps and custom marks. Invalid `decimalPlaces` values no longer cause a rendering error.
