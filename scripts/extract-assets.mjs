import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const root = path.resolve('.');
const inputPath = path.join(root, 'public/assets/generated/raypet-asset-sheet.png');
const outDir = path.join(root, 'public/assets/sprites');

const crops = [
  ['ray-idle', 16, 34, 240, 350],
  ['ray-singing', 244, 34, 300, 350],
  ['ray-standee', 535, 18, 345, 370],
  ['spot-practice-room', 845, 28, 219, 236],
  ['spot-seaside', 1085, 35, 203, 216],
  ['spot-prop-shop', 1303, 32, 209, 225],
  ['spot-message-wall', 952, 268, 235, 167],
  ['spot-record-cabin', 1212, 259, 250, 179],
  ['item-mic', 28, 407, 145, 180],
  ['item-star-light', 155, 400, 175, 190],
  ['item-glow-stick', 300, 400, 155, 190],
  ['item-message-flower', 448, 400, 175, 195],
  ['item-crystal-charm', 600, 392, 155, 205],
  ['style-healing', 780, 442, 145, 155],
  ['style-burning', 930, 442, 150, 155],
  ['style-denpa', 1085, 442, 125, 155],
  ['style-narrative', 1215, 442, 145, 155],
  ['style-starsea', 1358, 440, 165, 155],
  ['memory-ice-song', 32, 594, 260, 172],
  ['memory-sunset-pier', 276, 594, 270, 172],
  ['memory-starry-stage', 526, 594, 335, 172],
  ['bg-day-sea', 35, 815, 835, 80],
  ['bg-night-stage', 35, 905, 835, 88],
  ['share-frame', 908, 575, 560, 330]
];

function isGreenKey(name, r, g, b) {
  if (name.startsWith('ray-')) {
    return g > 45 && g > r * 1.05 && g > b * 1.05;
  }
  return g > 150 && g > r * 1.35 && g > b * 1.35 && g - Math.max(r, b) > 45;
}

function removeDetachedEdgeFragments(png) {
  const seen = new Uint8Array(png.width * png.height);
  const components = [];
  const stack = [];

  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const pos = png.width * y + x;
      const alpha = png.data[(pos << 2) + 3];

      if (alpha === 0 || seen[pos]) continue;

      const pixels = [];
      let touchesEdge = false;
      seen[pos] = 1;
      stack.push(pos);

      while (stack.length > 0) {
        const current = stack.pop();
        const px = current % png.width;
        const py = Math.floor(current / png.width);
        pixels.push(current);

        if (px === 0 || py === 0 || px === png.width - 1 || py === png.height - 1) {
          touchesEdge = true;
        }

        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0) continue;

            const nx = px + dx;
            const ny = py + dy;
            if (nx < 0 || ny < 0 || nx >= png.width || ny >= png.height) continue;

            const next = png.width * ny + nx;
            if (seen[next] || png.data[(next << 2) + 3] === 0) continue;

            seen[next] = 1;
            stack.push(next);
          }
        }
      }

      components.push({ pixels, touchesEdge });
    }
  }

  if (components.length <= 1) return png;

  const largest = components.reduce((best, component) => (
    component.pixels.length > best.pixels.length ? component : best
  ));

  for (const component of components) {
    if (component === largest || !component.touchesEdge) continue;

    for (const pos of component.pixels) {
      png.data[(pos << 2) + 3] = 0;
    }
  }

  return png;
}

function trimTransparent(png, pad = 4) {
  let minX = png.width;
  let minY = png.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < png.height; y += 1) {
    for (let x = 0; x < png.width; x += 1) {
      const idx = (png.width * y + x) << 2;
      if (png.data[idx + 3] > 0) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
      }
    }
  }

  if (maxX < 0) return png;

  minX = Math.max(0, minX - pad);
  minY = Math.max(0, minY - pad);
  maxX = Math.min(png.width - 1, maxX + pad);
  maxY = Math.min(png.height - 1, maxY + pad);

  const out = new PNG({
    width: maxX - minX + 1,
    height: maxY - minY + 1
  });

  for (let y = 0; y < out.height; y += 1) {
    for (let x = 0; x < out.width; x += 1) {
      const src = (png.width * (minY + y) + (minX + x)) << 2;
      const dst = (out.width * y + x) << 2;
      png.data.copy(out.data, dst, src, src + 4);
    }
  }

  return out;
}

const source = PNG.sync.read(fs.readFileSync(inputPath));
fs.mkdirSync(outDir, { recursive: true });

for (const [name, x, y, width, height] of crops) {
  const crop = new PNG({ width, height });

  for (let yy = 0; yy < height; yy += 1) {
    for (let xx = 0; xx < width; xx += 1) {
      const src = (source.width * (y + yy) + (x + xx)) << 2;
      const dst = (width * yy + xx) << 2;
      const r = source.data[src];
      const g = source.data[src + 1];
      const b = source.data[src + 2];
      const a = source.data[src + 3];

      crop.data[dst] = r;
      crop.data[dst + 1] = g;
      crop.data[dst + 2] = b;
      crop.data[dst + 3] = isGreenKey(name, r, g, b) ? 0 : a;
    }
  }

  const cleaned = name.startsWith('ray-') || name.startsWith('item-') || name.startsWith('memory-')
    ? removeDetachedEdgeFragments(crop)
    : crop;
  const trimmed = trimTransparent(cleaned, name.startsWith('ray-') ? 8 : 4);
  fs.writeFileSync(path.join(outDir, `${name}.png`), PNG.sync.write(trimmed));
}

fs.writeFileSync(path.join(outDir, 'item-energy-drink.png'), PNG.sync.write(createEnergyDrinkSprite()));

console.log(`Extracted ${crops.length + 1} assets to ${path.relative(root, outDir)}`);

function createEnergyDrinkSprite() {
  const png = new PNG({ width: 104, height: 160 });

  const rect = (x, y, width, height, color) => {
    for (let yy = y; yy < y + height; yy += 1) {
      for (let xx = x; xx < x + width; xx += 1) {
        if (xx < 0 || yy < 0 || xx >= png.width || yy >= png.height) continue;
        const dst = (png.width * yy + xx) << 2;
        png.data[dst] = color[0];
        png.data[dst + 1] = color[1];
        png.data[dst + 2] = color[2];
        png.data[dst + 3] = color[3];
      }
    }
  };

  const pixel = (x, y, color) => rect(x, y, 1, 1, color);
  const navy = [16, 34, 64, 255];
  const outline = [43, 68, 103, 255];
  const deepBlue = [42, 106, 178, 255];
  const blue = [86, 184, 238, 255];
  const pale = [192, 245, 255, 255];
  const white = [246, 255, 255, 255];
  const gold = [255, 213, 117, 255];
  const amber = [249, 164, 88, 255];
  const shadow = [5, 12, 28, 86];

  rect(32, 140, 40, 6, shadow);
  rect(39, 12, 26, 13, outline);
  rect(43, 9, 18, 8, pale);
  rect(42, 21, 20, 27, navy);
  rect(47, 21, 12, 27, blue);
  rect(35, 41, 34, 10, navy);
  rect(29, 51, 48, 84, navy);
  rect(33, 48, 40, 90, outline);
  rect(37, 52, 32, 78, deepBlue);
  rect(40, 55, 25, 70, blue);
  rect(44, 58, 10, 62, pale);
  rect(59, 58, 6, 60, [46, 136, 215, 255]);
  rect(34, 93, 38, 25, [20, 49, 87, 255]);
  rect(38, 96, 30, 18, [247, 220, 132, 255]);
  rect(43, 101, 20, 8, amber);
  rect(49, 73, 6, 6, white);
  rect(50, 69, 4, 14, white);
  rect(45, 74, 14, 4, white);
  pixel(35, 58, white);
  pixel(68, 78, pale);
  pixel(39, 126, pale);
  pixel(65, 124, pale);
  rect(40, 13, 23, 3, white);
  rect(42, 15, 19, 3, gold);
  rect(45, 24, 13, 18, pale);
  rect(39, 135, 34, 5, navy);
  rect(44, 138, 24, 4, outline);

  return trimTransparent(png, 4);
}
