import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const root = path.resolve('.');
const spriteDir = path.join(root, 'public/assets/sprites');
const outDir = path.join(root, 'public/assets/reference-slices');

const palette = [
  [5, 14, 30], [8, 20, 44], [16, 40, 75], [24, 62, 101],
  [39, 85, 130], [67, 128, 177], [31, 166, 204], [96, 218, 255],
  [195, 246, 255], [242, 251, 255], [255, 244, 207], [255, 218, 115],
  [201, 165, 111], [143, 114, 86], [81, 55, 45], [45, 96, 68],
  [96, 168, 114], [255, 146, 176], [176, 116, 255], [255, 132, 61],
  [214, 226, 242], [143, 165, 205], [255, 220, 196], [72, 103, 154]
];

const sources = {
  day: {
    file: 'reference-day-scene.png',
    width: 993,
    height: 906,
    slices: [
      ['sky-ocean-backdrop', 0, 0, 993, 320, 'scene-layer', 'visible'],
      ['harbor-plaza', 50, 300, 930, 590, 'scene-layer', 'partially-occluded'],
      ['practice-room', 68, 228, 265, 290, 'map-building', 'visible'],
      ['seaside-dock', 365, 225, 300, 260, 'map-building', 'visible'],
      ['prop-shop', 690, 202, 250, 315, 'map-building', 'visible'],
      ['message-wall', 62, 585, 245, 190, 'map-building', 'visible'],
      ['record-cabin', 590, 568, 285, 245, 'map-building', 'partially-occluded'],
      ['ray-and-speech', 386, 548, 230, 280, 'character-overlay', 'speech-occluded'],
      ['sign-practice', 145, 90, 130, 125, 'ui-label', 'visible'],
      ['sign-seaside', 452, 60, 135, 128, 'ui-label', 'visible'],
      ['sign-prop', 753, 86, 128, 126, 'ui-label', 'visible'],
      ['sign-wall', 108, 413, 128, 122, 'ui-label', 'visible'],
      ['sign-record', 724, 413, 127, 125, 'ui-label', 'visible'],
      ['foreground-foam', 0, 760, 993, 146, 'scene-layer', 'visible']
    ]
  },
  setup: {
    file: 'reference-song-setup-full.png',
    width: 1487,
    height: 1058,
    slices: [
      ['top-hud', 10, 10, 1467, 98, 'ui-shell', 'visible'],
      ['left-nav', 12, 140, 96, 600, 'ui-shell', 'visible'],
      ['map-area', 110, 130, 1018, 640, 'scene-layer', 'partially-occluded'],
      ['right-log-panel', 1147, 134, 322, 612, 'ui-panel', 'visible'],
      ['bottom-style-panel', 14, 768, 548, 252, 'ui-panel', 'visible'],
      ['bottom-support-panel', 575, 771, 510, 248, 'ui-panel', 'visible'],
      ['next-stream-panel', 1150, 785, 320, 246, 'ui-panel', 'visible'],
      ['map-spot-seaside', 265, 178, 150, 118, 'map-building', 'visible'],
      ['map-spot-prop', 500, 144, 180, 155, 'map-building', 'visible'],
      ['map-spot-wall', 835, 195, 205, 170, 'map-building', 'visible'],
      ['map-spot-practice', 195, 478, 230, 210, 'map-building', 'visible'],
      ['map-spot-ray', 484, 416, 202, 238, 'character-overlay', 'visible'],
      ['map-spot-record', 884, 480, 225, 210, 'map-building', 'visible'],
      ['style-card-healing', 28, 823, 96, 150, 'ui-card', 'selected'],
      ['style-card-burning', 133, 823, 96, 150, 'ui-card', 'visible'],
      ['style-card-denpa', 239, 823, 96, 150, 'ui-card', 'visible'],
      ['style-card-narrative', 344, 823, 96, 150, 'ui-card', 'visible'],
      ['style-card-starsea', 450, 823, 96, 150, 'ui-card', 'visible'],
      ['support-star-dust', 594, 824, 94, 146, 'ui-card', 'visible'],
      ['support-bouquet', 704, 824, 94, 146, 'ui-card', 'visible'],
      ['support-energy-drink', 815, 824, 94, 146, 'ui-card', 'visible'],
      ['support-glow-stick', 927, 824, 94, 146, 'ui-card', 'visible'],
      ['start-button', 1163, 943, 204, 62, 'ui-button', 'visible'],
      ['schedule-button', 1380, 943, 88, 62, 'ui-button', 'visible']
    ]
  },
  night: {
    file: 'reference-night-stage-full.png',
    width: 1487,
    height: 1058,
    slices: [
      ['top-hud', 10, 10, 1467, 98, 'ui-shell', 'visible'],
      ['stream-title-badge', 18, 124, 198, 92, 'ui-label', 'visible'],
      ['stage-field', 42, 122, 968, 710, 'scene-layer', 'partially-occluded'],
      ['stage-backdrop', 150, 123, 780, 385, 'scene-layer', 'visible'],
      ['stage-ray', 430, 356, 220, 255, 'character-overlay', 'visible'],
      ['audience-glowsticks', 190, 700, 790, 138, 'scene-layer', 'visible'],
      ['dock-left-foreground', 0, 650, 210, 215, 'scene-layer', 'visible'],
      ['live-chat-panel', 1038, 128, 430, 345, 'ui-panel', 'visible'],
      ['director-panel', 1038, 488, 430, 340, 'ui-panel', 'visible'],
      ['feedback-preview-panel', 1038, 844, 430, 196, 'ui-panel', 'visible'],
      ['mood-card', 112, 914, 218, 102, 'ui-card', 'visible'],
      ['style-choice-strip', 342, 912, 456, 104, 'ui-panel', 'visible'],
      ['choice-button-1', 1070, 670, 370, 51, 'ui-button', 'visible'],
      ['choice-button-2', 1070, 732, 370, 51, 'ui-button', 'visible'],
      ['choice-button-3', 1070, 792, 370, 51, 'ui-button', 'visible'],
      ['top-action-record', 1170, 40, 105, 48, 'ui-button', 'visible'],
      ['top-action-mute', 1292, 40, 84, 48, 'ui-button', 'visible'],
      ['top-action-reset', 1388, 40, 72, 48, 'ui-button', 'visible']
    ]
  }
};

const manifest = [];

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const [scene, config] of Object.entries(sources)) {
  const sourcePath = path.join(spriteDir, config.file);
  const source = PNG.sync.read(fs.readFileSync(sourcePath));
  const sheetEntries = [];

  for (const [name, x, y, width, height, kind, coverage] of config.slices) {
    const crop = pixelClean(cropPng(source, x, y, width, height), 2);
    const file = path.join(outDir, scene, `${name}.png`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, PNG.sync.write(crop));
    const entry = {
      scene,
      name,
      kind,
      coverage,
      source: `public/assets/sprites/${config.file}`,
      file: path.relative(root, file).replaceAll(path.sep, '/'),
      x,
      y,
      width,
      height
    };
    manifest.push(entry);
    sheetEntries.push(entry);
  }

  writeReconstruction(scene, config, sheetEntries);
  writeContactSheet(scene, sheetEntries);
}

const manifestPath = path.join(outDir, 'manifest.json');
fs.writeFileSync(manifestPath, JSON.stringify({
  generatedAt: new Date().toISOString(),
  note: 'Reference component crops from the three RayPet target screens. coverage marks pieces that need image generation or manual redraw before final full reconstruction.',
  sources: Object.fromEntries(Object.entries(sources).map(([scene, config]) => [scene, {
    file: `public/assets/sprites/${config.file}`,
    width: config.width,
    height: config.height
  }])),
  assets: manifest
}, null, 2));

console.log(`Sliced ${manifest.length} reference components into ${path.relative(root, outDir)}`);

function cropPng(source, x, y, width, height) {
  const out = new PNG({ width, height });
  for (let yy = 0; yy < height; yy += 1) {
    for (let xx = 0; xx < width; xx += 1) {
      const sx = Math.max(0, Math.min(source.width - 1, x + xx));
      const sy = Math.max(0, Math.min(source.height - 1, y + yy));
      const src = (sy * source.width + sx) << 2;
      const dst = (yy * width + xx) << 2;
      source.data.copy(out.data, dst, src, src + 4);
    }
  }
  return out;
}

function pixelClean(source, blockSize) {
  const out = new PNG({ width: source.width, height: source.height });
  for (let y = 0; y < source.height; y += blockSize) {
    for (let x = 0; x < source.width; x += blockSize) {
      const color = nearestColor(average(source, x, y, blockSize));
      for (let yy = y; yy < Math.min(y + blockSize, source.height); yy += 1) {
        for (let xx = x; xx < Math.min(x + blockSize, source.width); xx += 1) {
          const dst = (yy * source.width + xx) << 2;
          out.data[dst] = color[0];
          out.data[dst + 1] = color[1];
          out.data[dst + 2] = color[2];
          out.data[dst + 3] = color[3];
        }
      }
    }
  }
  return out;
}

function average(source, x, y, blockSize) {
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  let count = 0;
  for (let yy = y; yy < Math.min(y + blockSize, source.height); yy += 1) {
    for (let xx = x; xx < Math.min(x + blockSize, source.width); xx += 1) {
      const idx = (yy * source.width + xx) << 2;
      r += source.data[idx];
      g += source.data[idx + 1];
      b += source.data[idx + 2];
      a += source.data[idx + 3];
      count += 1;
    }
  }
  return [r / count, g / count, b / count, a / count];
}

function nearestColor([r, g, b, a]) {
  let best = palette[0];
  let bestDistance = Infinity;
  for (const color of palette) {
    const dr = r - color[0];
    const dg = g - color[1];
    const db = b - color[2];
    const distance = dr * dr + dg * dg + db * db;
    if (distance < bestDistance) {
      best = color;
      bestDistance = distance;
    }
  }
  return [best[0], best[1], best[2], Math.max(0, Math.min(255, Math.round(a / 16) * 16))];
}

function writeContactSheet(scene, entries) {
  const cell = 190;
  const labelHeight = 24;
  const columns = 4;
  const rows = Math.ceil(entries.length / columns);
  const sheet = new PNG({ width: columns * cell, height: rows * (cell + labelHeight) });
  fill(sheet, [5, 14, 30, 255]);
  entries.forEach((entry, index) => {
    const image = PNG.sync.read(fs.readFileSync(path.join(root, entry.file)));
    const maxScale = Math.min((cell - 18) / image.width, (cell - 34) / image.height, 1);
    const scaled = resizeNearest(image, Math.max(1, Math.floor(image.width * maxScale)), Math.max(1, Math.floor(image.height * maxScale)));
    const col = index % columns;
    const row = Math.floor(index / columns);
    const left = col * cell;
    const top = row * (cell + labelHeight);
    drawRect(sheet, left + 2, top + 2, cell - 4, cell + labelHeight - 4, [16, 40, 75, 255]);
    blit(sheet, scaled, left + Math.floor((cell - scaled.width) / 2), top + 10);
    drawTextStrip(sheet, left + 8, top + cell - 10, cell - 16, entry.coverage);
  });

  const sheetPath = path.join(outDir, `${scene}-sheet.png`);
  fs.writeFileSync(sheetPath, PNG.sync.write(sheet));
  manifest.push({
    scene,
    name: `${scene}-sheet`,
    kind: 'contact-sheet',
    coverage: 'overview',
    source: 'generated',
    file: path.relative(root, sheetPath).replaceAll(path.sep, '/'),
    x: 0,
    y: 0,
    width: sheet.width,
    height: sheet.height
  });
}

function writeReconstruction(scene, config, entries) {
  const proof = new PNG({ width: config.width, height: config.height });
  fill(proof, [5, 14, 30, 255]);

  for (const entry of entries) {
    const image = PNG.sync.read(fs.readFileSync(path.join(root, entry.file)));
    blit(proof, image, entry.x, entry.y);
  }

  const proofPath = path.join(outDir, `${scene}-reconstruction.png`);
  fs.writeFileSync(proofPath, PNG.sync.write(proof));
  manifest.push({
    scene,
    name: `${scene}-reconstruction`,
    kind: 'reconstruction-proof',
    coverage: 'overview',
    source: 'generated',
    file: path.relative(root, proofPath).replaceAll(path.sep, '/'),
    x: 0,
    y: 0,
    width: proof.width,
    height: proof.height
  });
}

function fill(image, color) {
  drawRect(image, 0, 0, image.width, image.height, color);
}

function drawRect(image, x, y, width, height, color) {
  for (let yy = Math.max(0, Math.floor(y)); yy < Math.min(image.height, Math.ceil(y + height)); yy += 1) {
    for (let xx = Math.max(0, Math.floor(x)); xx < Math.min(image.width, Math.ceil(x + width)); xx += 1) {
      const idx = (yy * image.width + xx) << 2;
      image.data[idx] = color[0];
      image.data[idx + 1] = color[1];
      image.data[idx + 2] = color[2];
      image.data[idx + 3] = color[3];
    }
  }
}

function drawTextStrip(image, x, y, width, text) {
  const color = text.includes('occluded') ? [255, 132, 61, 255] : text === 'selected' ? [255, 218, 115, 255] : [96, 218, 255, 255];
  drawRect(image, x, y, width, 8, [5, 14, 30, 255]);
  const pixels = Math.min(width - 8, text.length * 5);
  for (let index = 0; index < pixels; index += 7) {
    drawRect(image, x + 4 + index, y + 2, 4, 4, color);
  }
}

function resizeNearest(source, width, height) {
  const out = new PNG({ width, height });
  for (let y = 0; y < height; y += 1) {
    const sy = Math.min(source.height - 1, Math.floor((y / height) * source.height));
    for (let x = 0; x < width; x += 1) {
      const sx = Math.min(source.width - 1, Math.floor((x / width) * source.width));
      const src = (sy * source.width + sx) << 2;
      const dst = (y * width + x) << 2;
      source.data.copy(out.data, dst, src, src + 4);
    }
  }
  return out;
}

function blit(target, source, x, y) {
  for (let yy = 0; yy < source.height; yy += 1) {
    for (let xx = 0; xx < source.width; xx += 1) {
      const src = (yy * source.width + xx) << 2;
      const dstX = x + xx;
      const dstY = y + yy;
      if (dstX < 0 || dstY < 0 || dstX >= target.width || dstY >= target.height) continue;
      const dst = (dstY * target.width + dstX) << 2;
      source.data.copy(target.data, dst, src, src + 4);
    }
  }
}
