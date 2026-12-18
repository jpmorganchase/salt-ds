import { PNG } from "pngjs";
import { expect, it } from "vitest";
import { pixelDiff } from "../visualDiff.mjs";

function solid(width, height, rgba = 0x123456ff) {
  const image = new PNG({ width, height });
  for (let i = 0; i < image.data.length; i += 4)
    image.data.writeUInt32BE(rgba, i);
  return PNG.sync.write(image);
}

it("matches identical pixels and flags a single channel step", () => {
  const image = solid(1, 1);
  expect(pixelDiff(image, image).changedPixels).toBe(0);
  const diff = pixelDiff(image, solid(1, 1, 0x123556ff));
  expect(diff.changedPixels).toBe(1);
  expect(PNG.sync.read(diff.png).data.readUInt32BE(0)).toBe(0xff00ffff);
});

it("highlights both removed and added areas when a component resizes", () => {
  const diff = pixelDiff(solid(1, 2), solid(2, 1));
  expect(diff.changedPixels).toBe(2);
  const image = PNG.sync.read(diff.png);
  expect(image).toMatchObject({ width: 2, height: 2 });
  expect(image.data.readUInt32BE(12)).toBe(0);
});
