import { PNG } from "pngjs";

// Align at the top left and mark added or removed pixels even when a layout
// change resized the image. Keep the unchanged pixels faint for orientation.
export function pixelDiff(before, after) {
  const a = PNG.sync.read(before);
  const b = PNG.sync.read(after);
  const width = Math.max(a.width, b.width);
  const height = Math.max(a.height, b.height);
  const diff = new PNG({ width, height });
  let changedPixels = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      const oldPixel =
        x < a.width && y < a.height
          ? a.data.readUInt32BE((y * a.width + x) * 4)
          : undefined;
      const newPixel =
        x < b.width && y < b.height
          ? b.data.readUInt32BE((y * b.width + x) * 4)
          : undefined;
      if (oldPixel !== newPixel) {
        diff.data.writeUInt32BE(0xff00ffff, offset);
        changedPixels++;
      } else if (oldPixel !== undefined) {
        diff.data.writeUInt32BE(oldPixel, offset);
        diff.data[offset + 3] = Math.round(diff.data[offset + 3] / 4);
      }
    }
  }
  return { changedPixels, png: PNG.sync.write(diff) };
}
