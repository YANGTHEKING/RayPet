import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const root = path.resolve('.');
const spriteDir = path.join(root, 'public/assets/sprites');
const partsDir = path.join(root, 'public/assets/pixel-parts');

const manifest = [];

const palette = {
  clear: [0, 0, 0, 0],
  ink: [8, 17, 35, 255],
  ink2: [18, 39, 72, 255],
  navy: [13, 33, 62, 255],
  panel: [16, 44, 78, 255],
  panel2: [24, 62, 101, 255],
  gold: [244, 194, 97, 255],
  gold2: [255, 226, 139, 255],
  cream: [255, 242, 208, 255],
  white: [242, 251, 255, 255],
  sky: [92, 199, 250, 255],
  sky2: [36, 142, 218, 255],
  sea: [20, 169, 205, 255],
  sea2: [14, 104, 177, 255],
  seaDark: [7, 51, 104, 255],
  foam: [230, 255, 255, 255],
  stone: [194, 172, 139, 255],
  stone2: [143, 119, 95, 255],
  wood: [118, 77, 49, 255],
  wood2: [72, 45, 37, 255],
  leaf: [52, 112, 70, 255],
  leaf2: [29, 78, 58, 255],
  crystal: [95, 220, 255, 255],
  crystal2: [42, 129, 210, 255],
  crystal3: [185, 246, 255, 255],
  pink: [255, 142, 173, 255],
  purple: [176, 116, 255, 255],
  orange: [255, 132, 61, 255],
  red: [219, 76, 85, 255],
  green: [91, 214, 154, 255],
  yellow: [255, 224, 91, 255],
  skin: [255, 220, 196, 255],
  blush: [255, 151, 170, 255],
  hair: [210, 225, 242, 255],
  hair2: [143, 165, 205, 255],
  blue: [86, 179, 247, 255],
  blue2: [38, 94, 178, 255],
  dress: [238, 248, 255, 255],
  shadow: [0, 0, 0, 70]
};

const quantPalette = [
  palette.ink, palette.ink2, palette.navy, palette.panel, palette.panel2,
  palette.gold, palette.gold2, palette.cream, palette.white, palette.sky,
  palette.sky2, palette.sea, palette.sea2, palette.seaDark, palette.foam,
  palette.stone, palette.stone2, palette.wood, palette.wood2, palette.leaf,
  palette.leaf2, palette.crystal, palette.crystal2, palette.crystal3, palette.pink,
  palette.purple, palette.orange, palette.red, palette.green, palette.yellow,
  palette.skin, palette.blush, palette.hair, palette.hair2, palette.blue,
  palette.blue2, palette.dress, [55, 28, 64, 255], [88, 54, 114, 255],
  [9, 20, 52, 255], [12, 65, 116, 255], [245, 154, 92, 255],
  [126, 224, 198, 255], [255, 250, 175, 255], [68, 92, 137, 255]
];

const dims = {
  'bg-day-sea.png': [823, 79],
  'bg-day-underpaint.png': [993, 906],
  'bg-night-stage.png': [829, 88],
  'item-crystal-charm.png': [101, 160],
  'item-energy-drink.png': [56, 145],
  'item-glow-stick.png': [119, 161],
  'item-message-flower.png': [137, 165],
  'item-mic.png': [132, 169],
  'item-star-light.png': [117, 171],
  'memory-ice-song.png': [256, 166],
  'memory-starry-stage.png': [292, 164],
  'memory-sunset-pier.png': [243, 166],
  'ray-idle-01.png': [237, 328],
  'ray-idle-02.png': [237, 328],
  'ray-idle-03.png': [237, 328],
  'ray-idle-04.png': [237, 328],
  'ray-idle.png': [209, 314],
  'ray-sing-01.png': [263, 328],
  'ray-sing-02.png': [263, 328],
  'ray-sing-03.png': [263, 328],
  'ray-sing-04.png': [263, 328],
  'ray-sing-05.png': [263, 328],
  'ray-sing-06.png': [263, 328],
  'ray-singing.png': [235, 314],
  'ray-standee.png': [279, 339],
  'ray-walk-01.png': [237, 328],
  'ray-walk-02.png': [237, 328],
  'ray-walk-03.png': [237, 328],
  'ray-walk-04.png': [237, 328],
  'ray-walk-05.png': [237, 328],
  'ray-walk-06.png': [237, 328],
  'reference-hud-avatar.png': [78, 86],
  'share-frame.png': [543, 266],
  'spot-message-wall.png': [235, 167],
  'spot-practice-room.png': [219, 236],
  'spot-prop-shop.png': [209, 225],
  'spot-record-cabin.png': [250, 179],
  'spot-seaside.png': [203, 216],
  'style-burning.png': [130, 137],
  'style-denpa.png': [120, 134],
  'style-healing.png': [118, 132],
  'style-narrative.png': [119, 138],
  'style-starsea.png': [129, 131]
};

function ensureDir(filePath) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
}

function save(relPath, png, category, role) {
  const filePath = path.join(root, relPath);
  ensureDir(filePath);
  fs.writeFileSync(filePath, PNG.sync.write(png));
  manifest.push({
    file: relPath.replaceAll(path.sep, '/'),
    category,
    role,
    width: png.width,
    height: png.height
  });
}

function png(width, height) {
  return new PNG({ width, height });
}

function put(image, x, y, color) {
  const xx = Math.round(x);
  const yy = Math.round(y);
  if (xx < 0 || yy < 0 || xx >= image.width || yy >= image.height) return;
  const i = (yy * image.width + xx) << 2;
  image.data[i] = color[0];
  image.data[i + 1] = color[1];
  image.data[i + 2] = color[2];
  image.data[i + 3] = color[3];
}

function rect(image, x, y, width, height, color) {
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const right = Math.min(image.width, Math.ceil(x + width));
  const bottom = Math.min(image.height, Math.ceil(y + height));
  for (let yy = top; yy < bottom; yy += 1) {
    for (let xx = left; xx < right; xx += 1) {
      put(image, xx, yy, color);
    }
  }
}

function outlineRect(image, x, y, width, height, color, thickness = 1) {
  rect(image, x, y, width, thickness, color);
  rect(image, x, y + height - thickness, width, thickness, color);
  rect(image, x, y, thickness, height, color);
  rect(image, x + width - thickness, y, thickness, height, color);
}

function line(image, x0, y0, x1, y1, color, thickness = 1) {
  let x = Math.round(x0);
  let y = Math.round(y0);
  const endX = Math.round(x1);
  const endY = Math.round(y1);
  const dx = Math.abs(endX - x);
  const sx = x < endX ? 1 : -1;
  const dy = -Math.abs(endY - y);
  const sy = y < endY ? 1 : -1;
  let err = dx + dy;
  while (true) {
    rect(image, x - Math.floor(thickness / 2), y - Math.floor(thickness / 2), thickness, thickness, color);
    if (x === endX && y === endY) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
}

function polygon(image, points, color) {
  const ys = points.map(([, y]) => y);
  const minY = Math.max(0, Math.floor(Math.min(...ys)));
  const maxY = Math.min(image.height - 1, Math.ceil(Math.max(...ys)));
  for (let y = minY; y <= maxY; y += 1) {
    const nodes = [];
    for (let i = 0; i < points.length; i += 1) {
      const [x1, y1] = points[i];
      const [x2, y2] = points[(i + 1) % points.length];
      if ((y1 < y && y2 >= y) || (y2 < y && y1 >= y)) {
        nodes.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
      }
    }
    nodes.sort((a, b) => a - b);
    for (let i = 0; i < nodes.length; i += 2) {
      if (nodes[i + 1] === undefined) continue;
      rect(image, Math.floor(nodes[i]), y, Math.ceil(nodes[i + 1] - nodes[i]) + 1, 1, color);
    }
  }
}

function polyline(image, points, color, thickness = 1, closed = false) {
  for (let i = 0; i < points.length - 1; i += 1) {
    line(image, points[i][0], points[i][1], points[i + 1][0], points[i + 1][1], color, thickness);
  }
  if (closed && points.length > 1) {
    line(image, points.at(-1)[0], points.at(-1)[1], points[0][0], points[0][1], color, thickness);
  }
}

function ellipse(image, cx, cy, rx, ry, color) {
  const left = Math.floor(cx - rx);
  const right = Math.ceil(cx + rx);
  const top = Math.floor(cy - ry);
  const bottom = Math.ceil(cy + ry);
  for (let y = top; y <= bottom; y += 1) {
    for (let x = left; x <= right; x += 1) {
      const dx = (x - cx) / rx;
      const dy = (y - cy) / ry;
      if (dx * dx + dy * dy <= 1) put(image, x, y, color);
    }
  }
}

function diamond(image, cx, cy, rx, ry, color) {
  polygon(image, [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]], color);
}

function sparkle(image, x, y, size, color = palette.white) {
  rect(image, x - size, y, size * 2 + 1, 1, color);
  rect(image, x, y - size, 1, size * 2 + 1, color);
  if (size > 2) {
    put(image, x - 1, y - 1, color);
    put(image, x + 1, y + 1, color);
  }
}

function upscaleNearest(source, width, height) {
  const out = png(width, height);
  for (let y = 0; y < height; y += 1) {
    const sy = Math.min(source.height - 1, Math.floor((y / height) * source.height));
    for (let x = 0; x < width; x += 1) {
      const sx = Math.min(source.width - 1, Math.floor((x / width) * source.width));
      const src = (sy * source.width + sx) << 2;
      const dst = (y * width + x) << 2;
      out.data[dst] = source.data[src];
      out.data[dst + 1] = source.data[src + 1];
      out.data[dst + 2] = source.data[src + 2];
      out.data[dst + 3] = source.data[src + 3];
    }
  }
  return out;
}

function pixelCanvas(width, height, scale, draw) {
  const low = png(Math.max(1, Math.ceil(width / scale)), Math.max(1, Math.ceil(height / scale)));
  draw(low, low.width, low.height);
  return upscaleNearest(low, width, height);
}

function averageBlock(source, x, y, size) {
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  let count = 0;
  for (let yy = y; yy < Math.min(source.height, y + size); yy += 1) {
    for (let xx = x; xx < Math.min(source.width, x + size); xx += 1) {
      const i = (yy * source.width + xx) << 2;
      r += source.data[i];
      g += source.data[i + 1];
      b += source.data[i + 2];
      a += source.data[i + 3];
      count += 1;
    }
  }
  return [r / count, g / count, b / count, a / count];
}

function nearestPaletteColor([r, g, b, a]) {
  if (a < 16) return palette.clear;
  let best = quantPalette[0];
  let bestDistance = Infinity;
  for (const candidate of quantPalette) {
    const dr = r - candidate[0];
    const dg = g - candidate[1];
    const db = b - candidate[2];
    const distance = dr * dr + dg * dg + db * db;
    if (distance < bestDistance) {
      bestDistance = distance;
      best = candidate;
    }
  }
  return [best[0], best[1], best[2], Math.round(a)];
}

function pixelCleanExisting(relPath, blockSize, role) {
  const filePath = path.join(root, relPath);
  const source = PNG.sync.read(fs.readFileSync(filePath));
  const out = png(source.width, source.height);
  for (let y = 0; y < source.height; y += blockSize) {
    for (let x = 0; x < source.width; x += blockSize) {
      const color = nearestPaletteColor(averageBlock(source, x, y, blockSize));
      rect(out, x, y, blockSize, blockSize, color);
    }
  }
  save(relPath, out, 'runtime-reference', role);
}

function frame(image, x, y, width, height, fill = palette.panel, trim = palette.gold) {
  rect(image, x, y, width, height, palette.ink);
  outlineRect(image, x, y, width, height, trim, 1);
  outlineRect(image, x + 2, y + 2, width - 4, height - 4, palette.panel2, 1);
  rect(image, x + 4, y + 4, width - 8, height - 8, fill);
  rect(image, x + 5, y + 5, width - 10, 2, [255, 255, 255, 35]);
}

function crystal(image, cx, cy, scale = 1) {
  diamond(image, cx, cy, 6 * scale, 15 * scale, palette.crystal);
  polygon(image, [[cx, cy - 15 * scale], [cx + 2 * scale, cy], [cx, cy + 15 * scale]], palette.crystal3);
  polygon(image, [[cx - 6 * scale, cy], [cx, cy + 15 * scale], [cx - 11 * scale, cy + 6 * scale]], palette.crystal2);
  polygon(image, [[cx + 6 * scale, cy], [cx, cy + 15 * scale], [cx + 11 * scale, cy + 6 * scale]], palette.blue2);
  rect(image, cx - 8 * scale, cy + 15 * scale, 16 * scale, 2 * scale, [20, 55, 95, 180]);
  sparkle(image, cx + 1 * scale, cy - 6 * scale, Math.max(1, Math.round(2 * scale)), palette.white);
}

function star(image, cx, cy, scale = 1, color = palette.gold2) {
  diamond(image, cx, cy, 4 * scale, 14 * scale, color);
  diamond(image, cx, cy, 14 * scale, 4 * scale, color);
  diamond(image, cx, cy, 6 * scale, 6 * scale, palette.crystal);
  rect(image, cx - scale, cy - 16 * scale, 2 * scale, 32 * scale, palette.white);
  rect(image, cx - 16 * scale, cy - scale, 32 * scale, 2 * scale, palette.white);
}

function drawRay(image, width, height, options = {}) {
  const pose = options.pose ?? 'idle';
  const frameIndex = options.frame ?? 0;
  const cx = Math.floor(width / 2) + (pose === 'walk' ? (frameIndex % 2 ? 1 : -1) : 0);
  const ground = height - 5;
  const bounce = pose === 'idle' ? (frameIndex % 4 === 1 ? -1 : frameIndex % 4 === 3 ? 1 : 0) : 0;
  const singing = pose === 'sing';
  const standee = pose === 'standee';

  ellipse(image, cx, ground, 15, 4, palette.shadow);
  if (standee) {
    rect(image, cx - 23, ground - 5, 46, 5, palette.blue2);
    rect(image, cx - 17, ground - 8, 34, 3, palette.crystal);
  }

  const headY = 23 + bounce;
  const bodyY = 42 + bounce;
  ellipse(image, cx - 11, headY + 11, 8, 23, palette.hair2);
  ellipse(image, cx + 11, headY + 11, 8, 23, palette.hair2);
  line(image, cx - 18, headY + 23, cx - 21, ground - 17, palette.hair2, 3);
  line(image, cx + 18, headY + 23, cx + 22, ground - 18, palette.hair2, 3);
  ellipse(image, cx, headY + 5, 17, 17, palette.hair);
  polygon(image, [[cx - 18, headY - 4], [cx - 28, headY - 12], [cx - 23, headY + 8]], palette.hair);
  polygon(image, [[cx + 18, headY - 4], [cx + 28, headY - 12], [cx + 23, headY + 8]], palette.hair);
  polygon(image, [[cx - 24, headY - 8], [cx - 28, headY - 17], [cx - 18, headY - 12]], palette.white);
  polygon(image, [[cx + 24, headY - 8], [cx + 28, headY - 17], [cx + 18, headY - 12]], palette.white);

  ellipse(image, cx, headY + 5, 12, 11, palette.skin);
  rect(image, cx - 14, headY - 13, 28, 6, palette.white);
  rect(image, cx - 11, headY - 12, 9, 4, palette.crystal3);
  rect(image, cx + 2, headY - 12, 9, 4, palette.crystal3);
  rect(image, cx - 12, headY - 13, 24, 1, palette.blue2);
  rect(image, cx - 7, headY + 3, 3, 4, palette.blue2);
  rect(image, cx + 5, headY + 3, 3, 4, palette.blue2);
  put(image, cx - 6, headY + 3, palette.white);
  put(image, cx + 6, headY + 3, palette.white);
  rect(image, cx - 9, headY + 8, 3, 1, palette.blush);
  rect(image, cx + 7, headY + 8, 3, 1, palette.blush);
  rect(image, cx - 1, headY + 10, singing ? 3 : 2, singing ? 2 : 1, singing ? palette.red : palette.ink);

  rect(image, cx - 8, bodyY - 3, 16, 8, palette.dress);
  rect(image, cx - 10, bodyY + 5, 20, 10, palette.blue);
  polygon(image, [[cx - 13, bodyY + 15], [cx + 13, bodyY + 15], [cx + 18, bodyY + 28], [cx - 17, bodyY + 28]], palette.dress);
  line(image, cx - 15, bodyY + 23, cx + 15, bodyY + 23, palette.blue2, 1);
  rect(image, cx - 4, bodyY - 2, 8, 18, palette.cream);

  if (singing) {
    line(image, cx + 10, bodyY + 1, cx + 24, bodyY + 11, palette.skin, 3);
    rect(image, cx + 22, bodyY + 8, 7, 5, palette.ink2);
    rect(image, cx + 27, bodyY + 6, 6, 3, palette.crystal3);
    line(image, cx - 11, bodyY + 4, cx - 19, bodyY + 17, palette.skin, 3);
    sparkle(image, cx + 31, bodyY + 3, 2, palette.crystal3);
    sparkle(image, cx + 37, bodyY + 11, 1, palette.white);
  } else {
    line(image, cx - 11, bodyY + 2, cx - 19, bodyY + 13, palette.skin, 3);
    line(image, cx + 11, bodyY + 2, cx + 19, bodyY + 13, palette.skin, 3);
  }

  const step = pose === 'walk' ? (frameIndex % 3) - 1 : 0;
  line(image, cx - 6, bodyY + 28, cx - 8 - step, ground - 6, palette.skin, 3);
  line(image, cx + 6, bodyY + 28, cx + 8 + step, ground - 6, palette.skin, 3);
  rect(image, cx - 13 - step, ground - 6, 10, 5, palette.blue);
  rect(image, cx + 4 + step, ground - 6, 10, 5, palette.blue);
  rect(image, cx - 12 - step, ground - 3, 11, 3, palette.white);
  rect(image, cx + 3 + step, ground - 3, 11, 3, palette.white);
  sparkle(image, cx - 21, bodyY - 5, 2, palette.crystal);
  sparkle(image, cx + 18, bodyY + 29, 1, palette.gold2);
}

function characterSprite(fileName, pose, frameIndex = 0) {
  const [w, h] = dims[fileName];
  save(`public/assets/sprites/${fileName}`, pixelCanvas(w, h, 4, (image, width, height) => {
    drawRay(image, width, height, { pose, frame: frameIndex });
  }), 'runtime-sprite', `Ray ${pose} frame ${frameIndex}`);
}

function drawSeaStrip(image, width, height, night = false) {
  const top = night ? palette.seaDark : palette.sea2;
  const mid = night ? [8, 62, 124, 255] : palette.sea;
  rect(image, 0, 0, width, height, top);
  rect(image, 0, Math.floor(height * 0.35), width, Math.ceil(height * 0.65), mid);
  for (let y = 5; y < height; y += 9) {
    for (let x = (y * 7) % 19 - 18; x < width; x += 24) {
      rect(image, x, y, 12 + (x + y) % 9, 1, night ? palette.crystal : palette.foam);
      if ((x + y) % 3 === 0) rect(image, x + 8, y + 3, 6, 1, [255, 255, 255, night ? 110 : 190]);
    }
  }
  for (let i = 0; i < 8; i += 1) sparkle(image, 8 + i * 31, 8 + (i * 11) % Math.max(10, height - 16), 1, palette.white);
}

function drawDayUnderpaint(image, width, height) {
  for (let y = 0; y < height; y += 1) {
    const skyBand = y < height * 0.31;
    rect(image, 0, y, width, 1, skyBand ? (y < height * 0.13 ? palette.sky2 : palette.sky) : palette.sea);
  }
  drawSeaStrip(image, width, Math.floor(height * 0.31), false);
  rect(image, 0, 0, width, Math.floor(height * 0.32), [0, 0, 0, 0]);
  for (let i = 0; i < 5; i += 1) {
    drawCloud(image, 12 + i * 57, 16 + (i * 13) % 36, 1 + (i % 3) * 0.35);
  }
  drawIsoPlaza(image, Math.floor(width * 0.5), Math.floor(height * 0.62), Math.floor(width * 0.46), Math.floor(height * 0.29));
}

function drawCloud(image, x, y, scale = 1) {
  const s = Math.max(1, Math.round(scale * 2));
  rect(image, x, y + 5 * s, 22 * s, 4 * s, palette.white);
  rect(image, x + 4 * s, y + 2 * s, 10 * s, 5 * s, palette.white);
  rect(image, x + 12 * s, y, 11 * s, 7 * s, palette.cream);
  rect(image, x + 21 * s, y + 4 * s, 13 * s, 5 * s, palette.white);
  rect(image, x + 2 * s, y + 9 * s, 25 * s, s, [94, 160, 208, 110]);
}

function drawIsoPlaza(image, cx, cy, rx, ry) {
  const top = [[cx, cy - ry], [cx + rx, cy], [cx, cy + ry], [cx - rx, cy]];
  polygon(image, top, palette.stone);
  polyline(image, top, palette.wood2, 2, true);
  for (let i = -9; i <= 9; i += 1) {
    line(image, cx - rx + i * Math.floor(rx / 8), cy, cx + i * Math.floor(rx / 8), cy + ry, palette.stone2, 1);
    line(image, cx + rx + i * Math.floor(rx / 8), cy, cx + i * Math.floor(rx / 8), cy + ry, palette.cream, 1);
  }
}

function drawPracticeRoom(image, width, height) {
  drawIsoPlaza(image, Math.floor(width * 0.5), Math.floor(height * 0.73), Math.floor(width * 0.43), Math.floor(height * 0.2));
  polygon(image, [[width * 0.12, height * 0.29], [width * 0.45, height * 0.12], [width * 0.45, height * 0.58], [width * 0.12, height * 0.72]], [150, 207, 235, 255]);
  polygon(image, [[width * 0.45, height * 0.12], [width * 0.86, height * 0.28], [width * 0.86, height * 0.7], [width * 0.45, height * 0.58]], [105, 174, 217, 255]);
  polyline(image, [[width * 0.12, height * 0.29], [width * 0.45, height * 0.12], [width * 0.86, height * 0.28], [width * 0.86, height * 0.7], [width * 0.45, height * 0.87], [width * 0.12, height * 0.72]], palette.ink2, 2, true);
  rect(image, width * 0.32, height * 0.55, width * 0.28, height * 0.08, palette.ink2);
  rect(image, width * 0.34, height * 0.57, width * 0.24, height * 0.025, palette.white);
  for (let i = 0; i < 8; i += 1) rect(image, width * 0.35 + i * 2, height * 0.58, 1, 4, palette.ink);
  line(image, width * 0.22, height * 0.68, width * 0.28, height * 0.49, palette.wood2, 2);
  ellipse(image, width * 0.21, height * 0.72, 5, 10, palette.cream);
  rect(image, width * 0.6, height * 0.45, width * 0.2, height * 0.14, palette.panel);
  crystal(image, width * 0.68, height * 0.53, 1);
}

function drawSeasideSpot(image, width, height) {
  ellipse(image, width * 0.48, height * 0.72, width * 0.42, height * 0.12, [20, 169, 205, 170]);
  for (let i = 0; i < 4; i += 1) {
    line(image, width * (0.18 + i * 0.15), height * (0.68 + i * 0.015), width * (0.34 + i * 0.15), height * (0.67 + i * 0.018), palette.foam, 1);
  }
  polygon(image, [[width * 0.14, height * 0.55], [width * 0.62, height * 0.42], [width * 0.88, height * 0.58], [width * 0.38, height * 0.77]], palette.wood);
  polyline(image, [[width * 0.14, height * 0.55], [width * 0.62, height * 0.42], [width * 0.88, height * 0.58], [width * 0.38, height * 0.77]], palette.wood2, 2, true);
  for (let i = 0; i < 4; i += 1) {
    rect(image, width * (0.22 + i * 0.15), height * 0.44, 3, 30, palette.wood2);
    rect(image, width * (0.2 + i * 0.15), height * 0.42, 8, 4, palette.gold);
  }
  line(image, width * 0.25, height * 0.45, width * 0.72, height * 0.41, palette.cream, 2);
  rect(image, width * 0.55, height * 0.18, 4, height * 0.34, palette.ink2);
  polygon(image, [[width * 0.58, height * 0.21], [width * 0.86, height * 0.3], [width * 0.78, height * 0.44], [width * 0.58, height * 0.36]], palette.cream);
  line(image, width * 0.61, height * 0.29, width * 0.78, height * 0.34, palette.blue, 1);
  star(image, width * 0.49, height * 0.2, 1.4, palette.crystal3);
  ellipse(image, width * 0.23, height * 0.49, 8, 8, palette.red);
  ellipse(image, width * 0.23, height * 0.49, 4, 4, palette.white);
}

function drawPropShop(image, width, height) {
  ellipse(image, width * 0.52, height * 0.76, width * 0.35, height * 0.09, palette.shadow);
  rect(image, width * 0.18, height * 0.38, width * 0.66, height * 0.37, palette.cream);
  rect(image, width * 0.21, height * 0.42, width * 0.6, height * 0.28, palette.panel);
  for (let i = 0; i < 6; i += 1) {
    rect(image, width * 0.18 + i * width * 0.11, height * 0.31, width * 0.065, height * 0.13, i % 2 ? palette.cream : palette.blue);
  }
  ellipse(image, width * 0.51, height * 0.3, width * 0.33, height * 0.12, palette.cream);
  ellipse(image, width * 0.51, height * 0.27, width * 0.28, height * 0.1, palette.panel2);
  crystal(image, width * 0.51, height * 0.21, 1.6);
  outlineRect(image, width * 0.18, height * 0.38, width * 0.66, height * 0.37, palette.ink2, 2);
  rect(image, width * 0.31, height * 0.52, 5, 16, palette.crystal);
  rect(image, width * 0.46, height * 0.5, 8, 18, palette.gold);
  rect(image, width * 0.61, height * 0.52, 7, 15, palette.pink);
  drawFlowerPot(image, width * 0.78, height * 0.64, 1.1);
}

function drawMessageWall(image, width, height) {
  rect(image, width * 0.08, height * 0.2, width * 0.84, height * 0.58, palette.wood);
  rect(image, width * 0.11, height * 0.24, width * 0.78, height * 0.5, [132, 100, 73, 255]);
  outlineRect(image, width * 0.08, height * 0.2, width * 0.84, height * 0.58, palette.wood2, 2);
  for (let i = 0; i < 15; i += 1) {
    const x = width * (0.16 + (i % 5) * 0.14);
    const y = height * (0.28 + Math.floor(i / 5) * 0.14);
    const colors = [palette.cream, palette.sky, palette.pink, palette.panel2, palette.white];
    rect(image, x, y, width * 0.09, height * 0.1, colors[i % colors.length]);
    rect(image, x + 2, y + 3, width * 0.05, 1, palette.stone2);
  }
  drawFlowerPot(image, width * 0.13, height * 0.78, 1.3);
  drawFlowerPot(image, width * 0.8, height * 0.76, 1.1);
  crystal(image, width * 0.1, height * 0.75, 1.2);
}

function drawRecordCabin(image, width, height) {
  ellipse(image, width * 0.52, height * 0.83, width * 0.34, height * 0.08, palette.shadow);
  rect(image, width * 0.2, height * 0.42, width * 0.62, height * 0.34, palette.wood);
  polygon(image, [[width * 0.15, height * 0.42], [width * 0.5, height * 0.18], [width * 0.86, height * 0.42]], palette.wood2);
  polygon(image, [[width * 0.16, height * 0.38], [width * 0.5, height * 0.16], [width * 0.85, height * 0.38], [width * 0.77, height * 0.43], [width * 0.5, height * 0.27], [width * 0.24, height * 0.43]], palette.leaf2);
  outlineRect(image, width * 0.2, height * 0.42, width * 0.62, height * 0.34, palette.ink2, 2);
  rect(image, width * 0.44, height * 0.5, width * 0.16, height * 0.25, palette.panel2);
  outlineRect(image, width * 0.44, height * 0.5, width * 0.16, height * 0.25, palette.ink, 1);
  ellipse(image, width * 0.5, height * 0.35, 12, 12, palette.sky);
  line(image, width * 0.5, height * 0.24, width * 0.5, height * 0.46, palette.ink2, 1);
  line(image, width * 0.38, height * 0.35, width * 0.62, height * 0.35, palette.ink2, 1);
  line(image, width * 0.25, height * 0.71, width * 0.31, height * 0.51, palette.wood2, 2);
  ellipse(image, width * 0.24, height * 0.73, 7, 11, palette.cream);
  rect(image, width * 0.67, height * 0.57, 19, 18, palette.gold);
  ellipse(image, width * 0.69, height * 0.61, 5, 5, palette.wood2);
  crystal(image, width * 0.82, height * 0.72, 1.1);
}

function drawFlowerPot(image, x, y, scale = 1) {
  rect(image, x - 5 * scale, y + 4 * scale, 10 * scale, 5 * scale, palette.wood);
  rect(image, x - 4 * scale, y + 8 * scale, 8 * scale, 5 * scale, palette.wood2);
  for (let i = 0; i < 5; i += 1) {
    ellipse(image, x + (i - 2) * 4 * scale, y + (i % 2) * 3 * scale, 3 * scale, 3 * scale, [palette.white, palette.sky, palette.pink, palette.cream, palette.crystal][i]);
  }
  rect(image, x - 7 * scale, y + 6 * scale, 14 * scale, 2 * scale, palette.leaf);
}

function spotSprite(fileName, draw) {
  const [w, h] = dims[fileName];
  save(`public/assets/sprites/${fileName}`, pixelCanvas(w, h, 3, draw), 'runtime-sprite', fileName.replace('.png', ''));
}

function drawItem(image, width, height, kind) {
  ellipse(image, width / 2, height - 8, width * 0.28, 5, palette.shadow);
  if (kind === 'mic') {
    line(image, width * 0.28, height * 0.82, width * 0.68, height * 0.2, palette.gold, 3);
    ellipse(image, width * 0.58, height * 0.2, width * 0.18, height * 0.14, palette.white);
    for (let i = -2; i <= 2; i += 1) line(image, width * (0.45 + i * 0.03), height * 0.12, width * (0.68 + i * 0.03), height * 0.29, palette.hair2, 1);
    rect(image, width * 0.2, height * 0.78, width * 0.16, height * 0.08, palette.blue2);
    star(image, width * 0.24, height * 0.74, 0.8, palette.gold2);
  }
  if (kind === 'star-light') {
    line(image, width * 0.5, height * 0.36, width * 0.5, height * 0.84, palette.wood2, 3);
    rect(image, width * 0.42, height * 0.82, width * 0.16, height * 0.05, palette.gold);
    star(image, width * 0.5, height * 0.26, 1.8, palette.crystal3);
  }
  if (kind === 'glow-stick') {
    rect(image, width * 0.45, height * 0.2, width * 0.17, height * 0.56, palette.crystal);
    rect(image, width * 0.49, height * 0.18, width * 0.1, height * 0.58, palette.crystal3);
    rect(image, width * 0.39, height * 0.73, width * 0.25, height * 0.08, palette.blue2);
    line(image, width * 0.57, height * 0.81, width * 0.7, height * 0.93, palette.gold, 1);
    star(image, width * 0.72, height * 0.94, 0.6, palette.gold2);
  }
  if (kind === 'message-flower') {
    drawFlowerPot(image, width * 0.45, height * 0.38, 1.9);
    rect(image, width * 0.33, height * 0.59, width * 0.36, height * 0.18, palette.blue2);
    polygon(image, [[width * 0.33, height * 0.59], [width * 0.51, height * 0.68], [width * 0.69, height * 0.59], [width * 0.69, height * 0.77], [width * 0.33, height * 0.77]], palette.blue);
  }
  if (kind === 'crystal-charm') {
    rect(image, width * 0.45, height * 0.12, width * 0.12, height * 0.08, palette.gold);
    line(image, width * 0.51, height * 0.2, width * 0.51, height * 0.5, palette.gold, 1);
    crystal(image, width * 0.48, height * 0.6, 2.1);
    star(image, width * 0.66, height * 0.82, 0.8, palette.gold2);
    line(image, width * 0.55, height * 0.69, width * 0.66, height * 0.82, palette.gold, 1);
  }
  if (kind === 'energy-drink') {
    rect(image, width * 0.32, height * 0.15, width * 0.36, height * 0.68, palette.blue2);
    rect(image, width * 0.38, height * 0.11, width * 0.24, height * 0.08, palette.crystal3);
    rect(image, width * 0.37, height * 0.22, width * 0.27, height * 0.53, palette.blue);
    rect(image, width * 0.42, height * 0.25, width * 0.1, height * 0.45, palette.crystal3);
    rect(image, width * 0.34, height * 0.52, width * 0.32, height * 0.16, palette.gold2);
    line(image, width * 0.42, height * 0.6, width * 0.58, height * 0.6, palette.orange, 2);
  }
}

function itemSprite(fileName, kind) {
  const [w, h] = dims[fileName];
  save(`public/assets/sprites/${fileName}`, pixelCanvas(w, h, 3, (image, width, height) => drawItem(image, width, height, kind)), 'runtime-sprite', kind);
}

function drawStyle(image, width, height, kind) {
  ellipse(image, width / 2, height * 0.74, width * 0.28, height * 0.07, palette.shadow);
  if (kind === 'healing') {
    ellipse(image, width * 0.5, height * 0.42, width * 0.2, height * 0.17, palette.green);
    polygon(image, [[width * 0.34, height * 0.35], [width * 0.5, height * 0.68], [width * 0.66, height * 0.35], [width * 0.57, height * 0.26], [width * 0.5, height * 0.34], [width * 0.43, height * 0.26]], palette.green);
    sparkle(image, width * 0.5, height * 0.42, 3, palette.white);
  }
  if (kind === 'burning') {
    polygon(image, [[width * 0.5, height * 0.18], [width * 0.68, height * 0.45], [width * 0.56, height * 0.72], [width * 0.36, height * 0.68], [width * 0.32, height * 0.42]], palette.orange);
    polygon(image, [[width * 0.51, height * 0.32], [width * 0.6, height * 0.49], [width * 0.52, height * 0.65], [width * 0.42, height * 0.58]], palette.gold2);
    sparkle(image, width * 0.72, height * 0.29, 2, palette.gold2);
  }
  if (kind === 'denpa') {
    rect(image, width * 0.45, height * 0.34, width * 0.1, height * 0.32, palette.purple);
    polygon(image, [[width * 0.5, height * 0.22], [width * 0.63, height * 0.66], [width * 0.37, height * 0.66]], palette.purple);
    for (let i = 0; i < 3; i += 1) {
      outlineRect(image, width * (0.27 - i * 0.05), height * (0.28 - i * 0.04), width * (0.46 + i * 0.1), height * (0.28 + i * 0.08), palette.pink, 1);
    }
  }
  if (kind === 'narrative') {
    polygon(image, [[width * 0.3, height * 0.28], [width * 0.58, height * 0.2], [width * 0.7, height * 0.63], [width * 0.41, height * 0.72]], palette.panel2);
    rect(image, width * 0.37, height * 0.31, width * 0.2, 2, palette.gold2);
    rect(image, width * 0.38, height * 0.39, width * 0.22, 2, palette.white);
    line(image, width * 0.62, height * 0.25, width * 0.45, height * 0.7, palette.cream, 3);
  }
  if (kind === 'starsea') {
    star(image, width * 0.5, height * 0.4, 1.8, palette.crystal3);
    outlineRect(image, width * 0.22, height * 0.58, width * 0.56, height * 0.12, palette.blue2, 1);
    for (let i = 0; i < 8; i += 1) sparkle(image, width * (0.23 + i * 0.07), height * (0.2 + (i % 3) * 0.16), 1, palette.white);
  }
}

function styleSprite(fileName, kind) {
  const [w, h] = dims[fileName];
  save(`public/assets/sprites/${fileName}`, pixelCanvas(w, h, 3, (image, width, height) => drawStyle(image, width, height, kind)), 'runtime-sprite', `style ${kind}`);
}

function drawMemoryCard(image, width, height, kind) {
  frame(image, 1, 1, width - 2, height - 2, palette.panel, palette.gold);
  rect(image, 5, 5, width - 10, height - 10, kind === 'sunset' ? [211, 114, 101, 255] : kind === 'stage' ? [15, 33, 90, 255] : [67, 172, 221, 255]);
  if (kind === 'sunset') {
    rect(image, 5, height * 0.52, width - 10, height * 0.38, palette.seaDark);
    ellipse(image, width * 0.63, height * 0.38, width * 0.12, height * 0.12, palette.gold2);
    line(image, width * 0.3, height * 0.18, width * 0.3, height * 0.82, palette.ink2, 2);
    rect(image, width * 0.2, height * 0.8, width * 0.42, 4, palette.wood2);
  }
  if (kind === 'ice') {
    rect(image, 5, height * 0.58, width - 10, height * 0.3, palette.sea);
    for (let i = 0; i < 4; i += 1) drawCloud(image, 12 + i * 32, 12 + (i % 2) * 10, 0.55);
    crystal(image, width * 0.17, height * 0.68, 1.4);
    drawRay(image, Math.floor(width * 0.7), Math.floor(height * 0.88), { pose: 'idle', frame: 0 });
  }
  if (kind === 'stage') {
    rect(image, 5, height * 0.68, width - 10, height * 0.2, [21, 20, 58, 255]);
    for (let i = 0; i < 26; i += 1) rect(image, 12 + i * 10, height * 0.64 + (i % 5) * 3, 3, 14, i % 2 ? palette.purple : palette.crystal);
    star(image, width * 0.7, height * 0.22, 1.2, palette.crystal3);
    line(image, width * 0.25, height * 0.16, width * 0.25, height * 0.78, palette.ink2, 2);
    line(image, width * 0.72, height * 0.16, width * 0.72, height * 0.78, palette.ink2, 2);
  }
  for (let i = 0; i < 10; i += 1) sparkle(image, 16 + (i * 41) % (width - 30), 12 + (i * 23) % (height - 25), 1, palette.white);
}

function memorySprite(fileName, kind) {
  const [w, h] = dims[fileName];
  save(`public/assets/sprites/${fileName}`, pixelCanvas(w, h, 2, (image, width, height) => drawMemoryCard(image, width, height, kind)), 'runtime-sprite', `memory ${kind}`);
}

function drawShareFrame(image, width, height) {
  frame(image, 1, 1, width - 2, height - 2, [0, 0, 0, 0], palette.gold);
  outlineRect(image, 8, 8, width - 16, height - 16, palette.crystal3, 1);
  star(image, 38, 35, 1, palette.crystal3);
  star(image, width - 45, 42, 1, palette.crystal3);
  star(image, width / 2, height - 35, 1, palette.gold2);
  for (let i = 0; i < 14; i += 1) sparkle(image, 22 + (i * 37) % (width - 44), 24 + (i * 31) % (height - 48), 1, i % 2 ? palette.gold2 : palette.crystal3);
}

function drawHudAvatar(image, width, height) {
  frame(image, 1, 1, width - 2, height - 2, palette.panel, palette.gold);
  drawRay(image, width, height, { pose: 'idle', frame: 0 });
}

function drawUiAsset(relPath, width, height, type) {
  save(relPath, pixelCanvas(width, height, 2, (image, w, h) => {
    if (type === 'panel-top') frame(image, 1, 1, w - 2, h - 2, palette.navy, palette.gold);
    if (type === 'panel-side') frame(image, 1, 1, w - 2, h - 2, palette.panel, palette.gold);
    if (type === 'button-primary') {
      frame(image, 1, 1, w - 2, h - 2, palette.gold, palette.cream);
      rect(image, 5, 5, w - 10, h * 0.35, palette.gold2);
      rect(image, 8, h * 0.56, w - 16, 3, palette.wood);
    }
    if (type === 'button-secondary') frame(image, 1, 1, w - 2, h - 2, palette.panel2, palette.gold);
    if (type === 'slot') {
      frame(image, 1, 1, w - 2, h - 2, palette.ink2, palette.gold);
      rect(image, 6, 6, w - 12, h - 12, [255, 255, 255, 18]);
    }
    if (type === 'stat-bar') {
      rect(image, 0, 0, w, h, palette.ink);
      outlineRect(image, 0, 0, w, h, palette.panel2, 1);
      rect(image, 3, 3, w * 0.62, h - 6, palette.gold2);
      rect(image, 3, 3, w * 0.62, 2, palette.white);
    }
    if (type === 'pip') {
      diamond(image, w / 2, h / 2, w * 0.3, h * 0.38, palette.crystal);
      rect(image, w / 2 - 2, h / 2 - 5, 4, 10, palette.white);
    }
    if (type === 'speech') {
      rect(image, 4, 4, w - 8, h - 14, palette.cream);
      outlineRect(image, 4, 4, w - 8, h - 14, palette.wood2, 1);
      polygon(image, [[w * 0.42, h - 10], [w * 0.55, h - 10], [w * 0.48, h - 1]], palette.cream);
    }
    if (type === 'map-label') {
      frame(image, 1, 1, w - 2, h - 10, palette.panel, palette.gold);
      polygon(image, [[w / 2 - 6, h - 10], [w / 2 + 6, h - 10], [w / 2, h - 1]], palette.panel);
    }
    if (type === 'live') {
      frame(image, 1, 1, w - 2, h - 2, palette.navy, palette.gold);
      rect(image, 9, h / 2 - 3, 6, 6, palette.red);
      rect(image, 21, h / 2 - 1, w - 30, 2, palette.cream);
    }
  }), 'pixel-ui', type);
}

function drawIcon(relPath, type) {
  save(relPath, pixelCanvas(64, 64, 2, (image, w, h) => {
    frame(image, 1, 1, w - 2, h - 2, palette.panel, palette.gold);
    if (type === 'home') {
      polygon(image, [[16, 31], [32, 15], [48, 31]], palette.gold2);
      rect(image, 20, 31, 24, 19, palette.cream);
      rect(image, 29, 39, 6, 11, palette.panel2);
    }
    if (type === 'song') {
      rect(image, 28, 16, 5, 28, palette.crystal3);
      rect(image, 32, 16, 12, 4, palette.crystal3);
      ellipse(image, 24, 45, 7, 5, palette.crystal3);
    }
    if (type === 'growth') star(image, 32, 32, 1.3, palette.gold2);
    if (type === 'fans') {
      ellipse(image, 26, 25, 6, 6, palette.cream);
      ellipse(image, 39, 25, 6, 6, palette.cream);
      rect(image, 19, 35, 27, 12, palette.crystal);
    }
    if (type === 'memory') {
      rect(image, 18, 16, 28, 34, palette.cream);
      outlineRect(image, 18, 16, 28, 34, palette.gold, 1);
      rect(image, 23, 24, 18, 2, palette.panel2);
      rect(image, 23, 32, 14, 2, palette.panel2);
    }
    if (type === 'achievement') {
      rect(image, 26, 17, 12, 23, palette.gold2);
      rect(image, 21, 40, 22, 5, palette.gold);
      line(image, 26, 24, 16, 19, palette.gold, 2);
      line(image, 38, 24, 48, 19, palette.gold, 2);
    }
    if (type === 'settings') {
      ellipse(image, 32, 32, 16, 16, palette.cream);
      ellipse(image, 32, 32, 7, 7, palette.panel);
      for (let i = 0; i < 8; i += 1) {
        const a = (Math.PI * 2 * i) / 8;
        rect(image, 31 + Math.cos(a) * 18, 31 + Math.sin(a) * 18, 3, 3, palette.cream);
      }
    }
  }), 'pixel-ui-icon', type);
}

function drawComponent(relPath, width, height, type) {
  save(relPath, pixelCanvas(width, height, 2, (image, w, h) => {
    if (type === 'plaza-tile') {
      drawIsoPlaza(image, w / 2, h / 2, w * 0.42, h * 0.26);
    }
    if (type === 'rope-post') {
      ellipse(image, w / 2, h * 0.86, w * 0.26, h * 0.08, palette.shadow);
      rect(image, w * 0.42, h * 0.24, w * 0.16, h * 0.58, palette.wood);
      rect(image, w * 0.36, h * 0.18, w * 0.28, h * 0.1, palette.gold);
      rect(image, w * 0.44, h * 0.3, w * 0.06, h * 0.42, palette.gold2);
    }
    if (type === 'rope-segment') {
      line(image, 2, h * 0.4, w - 2, h * 0.58, palette.gold2, 3);
      line(image, 2, h * 0.56, w - 2, h * 0.74, palette.wood2, 2);
    }
    if (type === 'cloud') drawCloud(image, 4, 8, 1.2);
    if (type === 'foam') {
      drawSeaStrip(image, w, h, false);
      for (let x = 0; x < w; x += 12) line(image, x, h * 0.42 + (x % 24), x + 10, h * 0.44 + ((x + 9) % 21), palette.foam, 1);
    }
    if (type === 'flag-banner') {
      rect(image, w * 0.18, h * 0.16, 4, h * 0.7, palette.wood2);
      polygon(image, [[w * 0.24, h * 0.24], [w * 0.85, h * 0.34], [w * 0.75, h * 0.58], [w * 0.24, h * 0.48]], palette.cream);
      line(image, w * 0.32, h * 0.38, w * 0.66, h * 0.45, palette.blue, 1);
    }
    if (type === 'stage-truss') {
      rect(image, 0, h * 0.35, w, h * 0.18, palette.ink2);
      for (let x = 0; x < w; x += 18) {
        line(image, x, h * 0.35, x + 18, h * 0.53, palette.panel2, 1);
        line(image, x, h * 0.53, x + 18, h * 0.35, palette.panel2, 1);
      }
      for (let x = 6; x < w; x += 32) rect(image, x, h * 0.18, 8, 12, palette.ink);
    }
    if (type === 'spotlight') {
      polygon(image, [[w * 0.46, 0], [w * 0.58, 0], [w * 0.88, h], [w * 0.16, h]], [95, 220, 255, 70]);
      ellipse(image, w / 2, h * 0.1, 12, 6, palette.crystal);
    }
    if (type === 'glowstick-blue' || type === 'glowstick-purple') {
      const color = type === 'glowstick-blue' ? palette.crystal : palette.purple;
      rect(image, w * 0.44, h * 0.18, w * 0.12, h * 0.58, color);
      rect(image, w * 0.42, h * 0.78, w * 0.16, h * 0.08, palette.ink2);
      ellipse(image, w / 2, h * 0.9, w * 0.22, h * 0.05, palette.shadow);
    }
    if (type === 'speaker') {
      rect(image, w * 0.14, h * 0.3, w * 0.72, h * 0.46, palette.ink);
      rect(image, w * 0.19, h * 0.35, w * 0.62, h * 0.36, palette.panel2);
      outlineRect(image, w * 0.19, h * 0.35, w * 0.62, h * 0.36, palette.crystal2, 1);
      ellipse(image, w * 0.37, h * 0.53, 8, 8, palette.ink2);
      ellipse(image, w * 0.64, h * 0.53, 8, 8, palette.ink2);
      ellipse(image, w * 0.37, h * 0.53, 3, 3, palette.crystal);
      ellipse(image, w * 0.64, h * 0.53, 3, 3, palette.crystal);
      rect(image, w * 0.22, h * 0.74, w * 0.56, 4, palette.ink2);
    }
    if (type === 'mic-stand') {
      rect(image, w * 0.49, h * 0.24, 3, h * 0.5, palette.cream);
      rect(image, w * 0.38, h * 0.2, w * 0.26, h * 0.08, palette.ink2);
      rect(image, w * 0.3, h * 0.75, w * 0.42, 4, palette.panel2);
    }
    if (type === 'constellation-panel') {
      frame(image, 1, 1, w - 2, h - 2, palette.navy, palette.gold);
      const pts = [[w * 0.2, h * 0.72], [w * 0.38, h * 0.42], [w * 0.56, h * 0.55], [w * 0.72, h * 0.26]];
      polyline(image, pts, palette.cream, 1);
      pts.forEach(([x, y]) => sparkle(image, x, y, 2, palette.white));
    }
    if (type === 'floor-tile-night') {
      polygon(image, [[w / 2, 5], [w - 4, h / 2], [w / 2, h - 5], [4, h / 2]], palette.panel2);
      polyline(image, [[w / 2, 5], [w - 4, h / 2], [w / 2, h - 5], [4, h / 2]], palette.crystal, 1, true);
      sparkle(image, w * 0.53, h * 0.52, 2, palette.white);
    }
  }), 'pixel-scene-part', type);
}

function makeContactSheet() {
  const files = manifest
    .filter((item) => item.file.includes('/pixel-parts/'))
    .map((item) => item.file);
  const cell = 96;
  const cols = 8;
  const rows = Math.ceil(files.length / cols);
  const sheet = png(cols * cell, rows * cell);
  rect(sheet, 0, 0, sheet.width, sheet.height, palette.ink);
  files.forEach((file, index) => {
    const source = PNG.sync.read(fs.readFileSync(path.join(root, file)));
    const col = index % cols;
    const row = Math.floor(index / cols);
    const maxDim = Math.max(source.width, source.height);
    const scaled = upscaleNearest(source, Math.max(1, Math.round((source.width / maxDim) * 72)), Math.max(1, Math.round((source.height / maxDim) * 72)));
    const ox = col * cell + Math.floor((cell - scaled.width) / 2);
    const oy = row * cell + Math.floor((cell - scaled.height) / 2);
    blit(sheet, scaled, ox, oy);
    outlineRect(sheet, col * cell + 2, row * cell + 2, cell - 4, cell - 4, palette.panel2, 1);
  });
  save('public/assets/pixel-parts/pixel-component-sheet.png', sheet, 'pixel-atlas', 'contact sheet for generated components');
}

function blit(target, source, x, y) {
  for (let yy = 0; yy < source.height; yy += 1) {
    for (let xx = 0; xx < source.width; xx += 1) {
      const src = (yy * source.width + xx) << 2;
      if (source.data[src + 3] === 0) continue;
      put(target, x + xx, y + yy, [
        source.data[src],
        source.data[src + 1],
        source.data[src + 2],
        source.data[src + 3]
      ]);
    }
  }
}

function generateRuntimeSprites() {
  characterSprite('ray-idle.png', 'idle', 0);
  for (let i = 1; i <= 4; i += 1) characterSprite(`ray-idle-0${i}.png`, 'idle', i - 1);
  characterSprite('ray-singing.png', 'sing', 0);
  for (let i = 1; i <= 6; i += 1) characterSprite(`ray-sing-0${i}.png`, 'sing', i - 1);
  for (let i = 1; i <= 6; i += 1) characterSprite(`ray-walk-0${i}.png`, 'walk', i - 1);
  characterSprite('ray-standee.png', 'standee', 0);

  spotSprite('spot-practice-room.png', drawPracticeRoom);
  spotSprite('spot-seaside.png', drawSeasideSpot);
  spotSprite('spot-prop-shop.png', drawPropShop);
  spotSprite('spot-message-wall.png', drawMessageWall);
  spotSprite('spot-record-cabin.png', drawRecordCabin);

  itemSprite('item-mic.png', 'mic');
  itemSprite('item-star-light.png', 'star-light');
  itemSprite('item-glow-stick.png', 'glow-stick');
  itemSprite('item-message-flower.png', 'message-flower');
  itemSprite('item-crystal-charm.png', 'crystal-charm');
  itemSprite('item-energy-drink.png', 'energy-drink');

  styleSprite('style-healing.png', 'healing');
  styleSprite('style-burning.png', 'burning');
  styleSprite('style-denpa.png', 'denpa');
  styleSprite('style-narrative.png', 'narrative');
  styleSprite('style-starsea.png', 'starsea');

  memorySprite('memory-ice-song.png', 'ice');
  memorySprite('memory-sunset-pier.png', 'sunset');
  memorySprite('memory-starry-stage.png', 'stage');

  save('public/assets/sprites/share-frame.png', pixelCanvas(...dims['share-frame.png'], 2, drawShareFrame), 'runtime-sprite', 'share card frame');
  save('public/assets/sprites/reference-hud-avatar.png', pixelCanvas(...dims['reference-hud-avatar.png'], 2, drawHudAvatar), 'runtime-sprite', 'HUD avatar');
  save('public/assets/sprites/bg-day-sea.png', pixelCanvas(...dims['bg-day-sea.png'], 2, drawSeaStrip), 'runtime-background', 'day sea loop strip');
  save('public/assets/sprites/bg-day-underpaint.png', pixelCanvas(...dims['bg-day-underpaint.png'], 3, drawDayUnderpaint), 'runtime-background', 'day scene underpaint');
  save('public/assets/sprites/bg-night-stage.png', pixelCanvas(...dims['bg-night-stage.png'], 2, (image, width, height) => {
    drawSeaStrip(image, width, height, true);
    for (let i = 0; i < 20; i += 1) rect(image, 10 + i * 39, 50 + (i % 4) * 4, 5, 18, i % 2 ? palette.purple : palette.crystal);
    star(image, width / 2, 22, 1.2, palette.crystal3);
  }), 'runtime-background', 'night stage lower strip');
}

function generatePixelParts() {
  drawComponent('public/assets/pixel-parts/day/plaza-tile.png', 96, 64, 'plaza-tile');
  drawComponent('public/assets/pixel-parts/day/rope-post.png', 48, 96, 'rope-post');
  drawComponent('public/assets/pixel-parts/day/rope-segment.png', 96, 32, 'rope-segment');
  drawComponent('public/assets/pixel-parts/day/cloud-large.png', 96, 48, 'cloud');
  drawComponent('public/assets/pixel-parts/day/foam-edge.png', 128, 48, 'foam');
  drawComponent('public/assets/pixel-parts/day/flag-banner.png', 96, 96, 'flag-banner');
  save('public/assets/pixel-parts/day/star-crystal-small.png', pixelCanvas(64, 96, 2, (image, width, height) => crystal(image, width / 2, height * 0.42, 1.65)), 'pixel-scene-part', 'small star crystal');
  save('public/assets/pixel-parts/day/star-crystal-large.png', pixelCanvas(96, 128, 2, (image, width, height) => crystal(image, width / 2, height * 0.43, 2.6)), 'pixel-scene-part', 'large star crystal');

  drawComponent('public/assets/pixel-parts/night/stage-floor-tile.png', 96, 64, 'floor-tile-night');
  drawComponent('public/assets/pixel-parts/night/stage-truss.png', 160, 56, 'stage-truss');
  drawComponent('public/assets/pixel-parts/night/spotlight-blue.png', 96, 160, 'spotlight');
  drawComponent('public/assets/pixel-parts/night/audience-glowstick-blue.png', 32, 96, 'glowstick-blue');
  drawComponent('public/assets/pixel-parts/night/audience-glowstick-purple.png', 32, 96, 'glowstick-purple');
  drawComponent('public/assets/pixel-parts/night/mic-stand.png', 64, 128, 'mic-stand');
  drawComponent('public/assets/pixel-parts/night/stage-speaker.png', 96, 64, 'speaker');
  drawComponent('public/assets/pixel-parts/night/constellation-panel.png', 128, 96, 'constellation-panel');

  drawUiAsset('public/assets/pixel-parts/ui/panel-top.png', 320, 64, 'panel-top');
  drawUiAsset('public/assets/pixel-parts/ui/panel-side.png', 96, 320, 'panel-side');
  drawUiAsset('public/assets/pixel-parts/ui/button-primary.png', 160, 56, 'button-primary');
  drawUiAsset('public/assets/pixel-parts/ui/button-secondary.png', 160, 56, 'button-secondary');
  drawUiAsset('public/assets/pixel-parts/ui/card-slot.png', 96, 128, 'slot');
  drawUiAsset('public/assets/pixel-parts/ui/stat-bar.png', 120, 18, 'stat-bar');
  drawUiAsset('public/assets/pixel-parts/ui/action-pip.png', 32, 32, 'pip');
  drawUiAsset('public/assets/pixel-parts/ui/speech-bubble.png', 160, 96, 'speech');
  drawUiAsset('public/assets/pixel-parts/ui/map-label.png', 120, 80, 'map-label');
  drawUiAsset('public/assets/pixel-parts/ui/live-badge.png', 128, 40, 'live');

  for (const type of ['home', 'song', 'growth', 'fans', 'memory', 'achievement', 'settings']) {
    drawIcon(`public/assets/pixel-parts/ui/icon-${type}.png`, type);
  }
}

function generateReferenceCleanups() {
  pixelCleanExisting('public/assets/sprites/reference-day-scene.png', 2, 'day reference scene palette-cleaned');
  pixelCleanExisting('public/assets/sprites/reference-song-setup-full.png', 2, 'song setup UI reference palette-cleaned');
  pixelCleanExisting('public/assets/sprites/reference-night-stage-full.png', 2, 'night stage UI reference palette-cleaned');
}

generateReferenceCleanups();
generateRuntimeSprites();
generatePixelParts();
makeContactSheet();

const manifestPath = path.join(root, 'public/assets/pixel-parts/manifest.json');
ensureDir(manifestPath);
fs.writeFileSync(manifestPath, JSON.stringify({
  generatedAt: new Date().toISOString(),
  note: 'Pixel texture kit generated by scripts/redraw-pixel-assets.mjs. Runtime code is unchanged.',
  assets: manifest
}, null, 2));

console.log(`Generated ${manifest.length} pixel assets.`);
