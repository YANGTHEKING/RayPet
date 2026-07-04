import fs from 'node:fs';
import path from 'node:path';
import { PNG } from 'pngjs';

const root = path.resolve('.');
const referenceManifestPath = path.join(root, 'public/assets/reference-slices/manifest.json');
const outDir = path.join(root, 'public/assets/pixel-components');

const palette = [
  [5, 14, 30], [8, 20, 44], [16, 40, 75], [24, 62, 101],
  [39, 85, 130], [67, 128, 177], [31, 166, 204], [96, 218, 255],
  [195, 246, 255], [242, 251, 255], [255, 244, 207], [255, 218, 115],
  [201, 165, 111], [143, 114, 86], [81, 55, 45], [45, 96, 68],
  [96, 168, 114], [255, 146, 176], [176, 116, 255], [255, 132, 61],
  [214, 226, 242], [143, 165, 205], [255, 220, 196], [72, 103, 154],
  [118, 234, 255], [255, 243, 164], [15, 34, 59], [9, 23, 43]
];

const sourceManifest = JSON.parse(fs.readFileSync(referenceManifestPath, 'utf8'));
const componentEntries = sourceManifest.assets.filter((asset) => !asset.kind.includes('sheet') && !asset.kind.includes('proof'));
const sceneConfigs = sourceManifest.sources;
const manifestAssets = [];

const occlusionRepairs = {
  'day/harbor-plaza': [
    { x: 18, y: 0, width: 265, height: 218 },
    { x: 315, y: 0, width: 300, height: 185 },
    { x: 640, y: 0, width: 250, height: 217 },
    { x: 12, y: 285, width: 245, height: 190 },
    { x: 540, y: 268, width: 285, height: 245 },
    { x: 336, y: 248, width: 230, height: 280 }
  ],
  'setup/map-area': [
    { x: 155, y: 48, width: 150, height: 118 },
    { x: 390, y: 14, width: 180, height: 155 },
    { x: 725, y: 65, width: 205, height: 170 },
    { x: 85, y: 348, width: 230, height: 210 },
    { x: 374, y: 286, width: 202, height: 238 },
    { x: 774, y: 350, width: 225, height: 210 }
  ],
  'night/stage-field': [
    { x: 108, y: 1, width: 780, height: 385 },
    { x: 388, y: 234, width: 220, height: 255 },
    { x: 148, y: 578, width: 790, height: 132 },
    { x: 0, y: 528, width: 168, height: 182 }
  ]
};

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const entry of componentEntries) {
  const sourcePath = path.join(root, entry.source);
  const source = PNG.sync.read(fs.readFileSync(sourcePath));
  const grid = pixelGridFor(entry);
  let component = pixelRedraw(cropPng(source, entry.x, entry.y, entry.width, entry.height), grid);
  const completion = completeComponent(entry, component);
  component = pixelRedraw(component, grid);
  const file = path.join(outDir, entry.scene, `${entry.name}.png`);
  savePng(file, component);
  manifestAssets.push({
    ...entry,
    coverage: completion.coverage,
    file: relative(file),
    referenceFile: entry.file,
    generation: completion.generation,
    repairNotes: completion.repairNotes,
    pixelGrid: grid
  });
}

const repaired = repairSetupHealingIdle();
manifestAssets.push(repaired);
writeSelectionCheck();
writeUiSurfaceAssets();

for (const scene of Object.keys(sceneConfigs)) {
  const entries = manifestAssets.filter((entry) => entry.scene === scene && entry.kind !== 'ui-overlay');
  writeReconstruction(scene, sceneConfigs[scene], entries);
  writeContactSheet(scene, entries);
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify({
  generatedAt: new Date().toISOString(),
  method: 'Each component is cropped from the original reference screen, redrawn onto a fixed pixel grid, snapped to the RayPet palette, and saved as its own runtime PNG.',
  sourceManifest: 'public/assets/reference-slices/manifest.json',
  sourceVisuals: sceneConfigs,
  repairQueue: manifestAssets
    .filter((asset) => asset.coverage.includes('needs-repair'))
    .map(({ scene, name, coverage, kind }) => ({ scene, name, coverage, kind })),
  completedRepairs: manifestAssets
    .filter((asset) => asset.repairNotes?.length)
    .map(({ scene, name, coverage, kind, repairNotes }) => ({ scene, name, coverage, kind, repairNotes })),
  assets: manifestAssets
}, null, 2));

console.log(`Built ${manifestAssets.length} pixel components into ${relative(outDir)}`);

function pixelGridFor(entry) {
  if (entry.kind === 'ui-button' || entry.kind === 'ui-card') return 2;
  if (entry.kind === 'character-overlay') return 2;
  if (entry.width > 700 || entry.height > 500) return 3;
  return 2;
}

function completeComponent(entry, image) {
  const key = `${entry.scene}/${entry.name}`;
  const repairNotes = [];

  if (entry.coverage === 'selected') {
    repairNotes.push('Kept as the selected-state component; idle state is emitted separately as setup/style-card-healing-idle.png.');
    return {
      coverage: 'state-selected',
      generation: 'palette-quantized-pixel-redraw-state',
      repairNotes
    };
  }

  if (entry.coverage === 'speech-occluded') {
    repairNotes.push('Kept as a composite Ray plus speech overlay because the reference state displays them together.');
    return {
      coverage: 'visible-composite',
      generation: 'palette-quantized-pixel-redraw-composite',
      repairNotes
    };
  }

  if (key === 'day/record-cabin') {
    repairNotes.push('Kept intact as the visible record cabin building; surrounding scene layers carry the repair burden.');
    return {
      coverage: 'visible-building',
      generation: 'palette-quantized-pixel-redraw-verified',
      repairNotes
    };
  }

  const regions = occlusionRepairs[key] ?? [];
  if (!regions.length) {
    return {
      coverage: entry.coverage,
      generation: 'palette-quantized-pixel-redraw',
      repairNotes
    };
  }

  for (const region of regions) {
    healRectFromEdges(image, region);
  }
  repairNotes.push(`Filled ${regions.length} covered region${regions.length === 1 ? '' : 's'} from neighboring pixels before final palette snapping.`);

  return {
    coverage: 'repaired-occlusion',
    generation: 'palette-quantized-pixel-redraw-occlusion-repair',
    repairNotes
  };
}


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

function pixelRedraw(source, grid) {
  const out = new PNG({ width: source.width, height: source.height });
  for (let y = 0; y < source.height; y += grid) {
    for (let x = 0; x < source.width; x += grid) {
      const color = nearestColor(average(source, x, y, grid));
      rect(out, x, y, grid, grid, color);
    }
  }
  return out;
}

function average(source, x, y, size) {
  let r = 0;
  let g = 0;
  let b = 0;
  let a = 0;
  let count = 0;
  for (let yy = y; yy < Math.min(y + size, source.height); yy += 1) {
    for (let xx = x; xx < Math.min(x + size, source.width); xx += 1) {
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

function repairSetupHealingIdle() {
  const selectedPath = path.join(outDir, 'setup/style-card-healing.png');
  const donorPath = path.join(outDir, 'setup/style-card-burning.png');
  const repairedPath = path.join(outDir, 'setup/style-card-healing-idle.png');
  const repaired = PNG.sync.read(fs.readFileSync(selectedPath));
  const donor = PNG.sync.read(fs.readFileSync(donorPath));

  copyRect(repaired, donor, 0, 0, repaired.width, 6);
  copyRect(repaired, donor, 0, repaired.height - 10, repaired.width, 10);
  copyRect(repaired, donor, 0, 0, 8, repaired.height);
  copyRect(repaired, donor, repaired.width - 8, 0, 8, repaired.height);
  copyRect(repaired, donor, 0, 0, 36, 36);

  for (let y = 0; y < repaired.height; y += 1) {
    for (let x = 0; x < repaired.width; x += 1) {
      const idx = (y * repaired.width + x) << 2;
      const r = repaired.data[idx];
      const g = repaired.data[idx + 1];
      const b = repaired.data[idx + 2];
      const isSelectionGlow = r > 210 && g > 195 && b < 180;
      const isCyanGlow = r < 150 && g > 180 && b > 210 && (x < 12 || y < 12 || x > repaired.width - 14 || y > repaired.height - 14);
      if (isSelectionGlow || isCyanGlow) {
        const donorIdx = (y * donor.width + x) << 2;
        donor.data.copy(repaired.data, idx, donorIdx, donorIdx + 4);
      }
    }
  }

  savePng(repairedPath, repaired);
  return {
    scene: 'setup',
    name: 'style-card-healing-idle',
    kind: 'ui-card',
    coverage: 'repaired-from-selected',
    source: 'public/assets/sprites/reference-song-setup-full.png',
    file: relative(repairedPath),
    referenceFile: 'public/assets/reference-slices/setup/style-card-healing.png',
    x: 28,
    y: 823,
    width: repaired.width,
    height: repaired.height,
    generation: 'pixel-repair-from-neighbor-card',
    pixelGrid: 2
  };
}

function writeSelectionCheck() {
  const image = new PNG({ width: 30, height: 30 });
  rect(image, 0, 0, 30, 30, [0, 0, 0, 0]);
  rect(image, 2, 2, 26, 26, [5, 14, 30, 235]);
  rect(image, 4, 4, 22, 22, [255, 243, 164, 255]);
  rect(image, 6, 6, 18, 18, [96, 218, 255, 255]);
  rect(image, 8, 8, 14, 14, [255, 244, 207, 255]);
  rect(image, 9, 15, 4, 4, [16, 40, 75, 255]);
  rect(image, 13, 18, 4, 4, [16, 40, 75, 255]);
  rect(image, 17, 11, 4, 4, [16, 40, 75, 255]);
  rect(image, 21, 8, 3, 4, [16, 40, 75, 255]);
  const file = path.join(outDir, 'ui/selection-check.png');
  savePng(file, image);
  manifestAssets.push({
    scene: 'ui',
    name: 'selection-check',
    kind: 'ui-overlay',
    coverage: 'runtime-state',
    source: 'generated',
    file: relative(file),
    referenceFile: null,
    x: 0,
    y: 0,
    width: image.width,
    height: image.height,
    generation: 'hand-pixeled-overlay',
    pixelGrid: 2
  });
}

function writeUiSurfaceAssets() {
  const specs = [
    ['panel-frame', 192, 128, 'ui-surface', 'large app panel frame', drawPanelFrame],
    ['modal-frame', 256, 160, 'ui-surface', 'modal panel frame', drawModalFrame],
    ['card-frame', 144, 96, 'ui-surface', 'nested card frame', drawCardFrame],
    ['memory-card-frame', 220, 220, 'ui-surface', 'memory card frame', drawMemoryCardFrame],
    ['share-card-frame', 543, 266, 'ui-surface', 'memorial share frame', drawShareCardFrame],
    ['button-primary', 160, 56, 'ui-control', 'primary button surface', (image) => drawButton(image, true)],
    ['button-secondary', 160, 56, 'ui-control', 'secondary button surface', (image) => drawButton(image, false)],
    ['input-frame', 220, 52, 'ui-control', 'select and input surface', drawInputFrame],
    ['list-row', 220, 52, 'ui-surface', 'modal and log row surface', drawListRow],
    ['stat-tile', 120, 70, 'ui-surface', 'stat and segmented tile surface', drawStatTile],
    ['page-bg', 160, 160, 'ui-surface', 'page background tile', drawPageBg],
    ['meter-track', 96, 12, 'ui-control', 'meter track surface', (image) => drawMeter(image, false)],
    ['meter-fill', 96, 12, 'ui-control', 'meter fill surface', (image) => drawMeter(image, true)],
    ['pip-empty', 32, 30, 'ui-control', 'empty action point pip', (image) => drawPip(image, false)],
    ['pip-filled', 32, 30, 'ui-control', 'filled action point pip', (image) => drawPip(image, true)]
  ];

  const entries = [];
  for (const [name, width, height, kind, role, draw] of specs) {
    const image = new PNG({ width, height });
    draw(image);
    const file = path.join(outDir, 'ui', `${name}.png`);
    savePng(file, image);
    const entry = {
      scene: 'ui',
      name,
      kind,
      coverage: 'generated',
      source: 'generated',
      file: relative(file),
      referenceFile: null,
      x: 0,
      y: 0,
      width,
      height,
      generation: 'hand-pixeled-ui-surface',
      role,
      pixelGrid: 2
    };
    manifestAssets.push(entry);
    entries.push(entry);
  }

  writeUiSurfaceSheet(entries);
}

function drawPanelFrame(image) {
  drawBaseSurface(image, [16, 40, 75, 255], [24, 62, 101, 255], [244, 200, 95, 255]);
  rect(image, 8, 8, image.width - 16, 4, [91, 220, 255, 80]);
  drawPixelNoise(image, [91, 220, 255, 32], 10);
}

function drawModalFrame(image) {
  drawBaseSurface(image, [12, 30, 57, 255], [24, 62, 101, 255], [255, 218, 115, 255]);
  rect(image, 10, 10, image.width - 20, 5, [255, 240, 191, 65]);
  rect(image, image.width - 28, 8, 12, 4, [91, 220, 255, 120]);
  drawPixelNoise(image, [91, 220, 255, 26], 12);
}

function drawCardFrame(image) {
  drawBaseSurface(image, [5, 18, 38, 255], [16, 40, 75, 255], [201, 165, 111, 255]);
  rect(image, 6, image.height - 12, image.width - 12, 3, [91, 220, 255, 70]);
  drawPixelNoise(image, [255, 218, 115, 20], 13);
}

function drawMemoryCardFrame(image) {
  drawBaseSurface(image, [5, 17, 38, 255], [16, 40, 75, 255], [244, 200, 95, 255]);
  rect(image, 8, 8, image.width - 16, Math.floor(image.height * 0.58), [8, 20, 44, 230]);
  rect(image, 12, 12, image.width - 24, Math.floor(image.height * 0.58) - 8, [16, 40, 75, 255]);
  rect(image, 12, Math.floor(image.height * 0.72), image.width - 24, 4, [91, 220, 255, 80]);
}

function drawShareCardFrame(image) {
  drawBaseSurface(image, [8, 20, 44, 255], [24, 62, 101, 255], [255, 218, 115, 255]);
  for (let x = 24; x < image.width - 24; x += 34) sparklePixel(image, x, 24 + (x % 68), 2, [195, 246, 255, 210]);
  for (let x = 18; x < image.width - 18; x += 28) rect(image, x, image.height - 22, 14, 2, [91, 220, 255, 95]);
  rect(image, 30, 36, image.width - 60, image.height - 72, [16, 40, 75, 145]);
}

function drawButton(image, primary) {
  const fill = primary ? [255, 209, 95, 255] : [22, 52, 95, 255];
  const shade = primary ? [122, 77, 31, 255] : [7, 22, 48, 255];
  const highlight = primary ? [255, 240, 191, 255] : [91, 220, 255, 140];
  rect(image, 0, 0, image.width, image.height, [0, 0, 0, 0]);
  rect(image, 2, 2, image.width - 4, image.height - 7, fill);
  rect(image, 4, 4, image.width - 8, Math.floor((image.height - 12) / 2), primary ? [255, 240, 191, 255] : [36, 82, 127, 255]);
  rect(image, 2, image.height - 7, image.width - 4, 5, shade);
  outlineRect(image, 1, 1, image.width - 2, image.height - 7, [244, 200, 95, 255], 2);
  outlineRect(image, 5, 5, image.width - 10, image.height - 15, highlight, 1);
}

function drawInputFrame(image) {
  drawBaseSurface(image, [16, 40, 75, 255], [8, 20, 44, 255], [244, 200, 95, 255]);
  rect(image, 10, 10, image.width - 20, image.height - 20, [8, 20, 44, 240]);
  rect(image, image.width - 26, 18, 12, 4, [255, 218, 115, 255]);
  rect(image, image.width - 22, 22, 4, 4, [255, 218, 115, 255]);
}

function drawListRow(image) {
  drawBaseSurface(image, [8, 20, 44, 255], [16, 40, 75, 255], [67, 128, 177, 255]);
  rect(image, 8, 8, 5, image.height - 16, [244, 200, 95, 255]);
  rect(image, 18, 10, image.width - 32, 2, [91, 220, 255, 80]);
}

function drawStatTile(image) {
  drawBaseSurface(image, [5, 18, 38, 255], [16, 40, 75, 255], [91, 220, 255, 255]);
  rect(image, 10, image.height - 14, image.width - 20, 5, [255, 218, 115, 255]);
  rect(image, 10, image.height - 14, Math.floor((image.width - 20) * 0.48), 5, [91, 220, 255, 255]);
}

function drawPip(image, filled) {
  rect(image, 0, 0, image.width, image.height, [0, 0, 0, 0]);
  rect(image, 2, 2, image.width - 4, image.height - 6, filled ? [83, 216, 255, 255] : [17, 38, 64, 255]);
  outlineRect(image, 1, 1, image.width - 2, image.height - 6, [120, 223, 255, 255], 2);
  rect(image, 5, 5, image.width - 10, 5, filled ? [191, 247, 255, 255] : [36, 82, 127, 255]);
  rect(image, 4, image.height - 6, image.width - 8, 4, filled ? [36, 149, 201, 255] : [7, 22, 48, 255]);
}

function drawPageBg(image) {
  rect(image, 0, 0, image.width, image.height, [7, 22, 45, 255]);
  for (let y = 0; y < image.height; y += 8) {
    rect(image, 0, y, image.width, 2, [9, 39, 72, 255]);
  }
  for (let x = 0; x < image.width; x += 16) {
    rect(image, x, 0, 2, image.height, [8, 28, 58, 255]);
  }
  for (let y = 10; y < image.height; y += 32) {
    for (let x = 10 + ((y / 2) % 16); x < image.width; x += 40) {
      rect(image, x, y, 2, 2, [91, 220, 255, 54]);
    }
  }
}

function drawMeter(image, filled) {
  rect(image, 0, 0, image.width, image.height, filled ? [91, 220, 255, 255] : [7, 22, 45, 255]);
  outlineRect(image, 0, 0, image.width, image.height, filled ? [255, 218, 115, 255] : [67, 128, 177, 255], 1);
  if (filled) {
    rect(image, 2, 2, Math.floor(image.width * 0.58), image.height - 4, [91, 220, 255, 255]);
    rect(image, Math.floor(image.width * 0.58), 2, image.width - Math.floor(image.width * 0.58) - 2, image.height - 4, [255, 218, 115, 255]);
  } else {
    for (let x = 4; x < image.width - 4; x += 8) rect(image, x, 4, 3, 3, [24, 62, 101, 255]);
  }
}

function drawBaseSurface(image, outer, inner, trim) {
  rect(image, 0, 0, image.width, image.height, [0, 0, 0, 0]);
  rect(image, 3, 3, image.width - 6, image.height - 9, outer);
  rect(image, 6, 6, image.width - 12, image.height - 15, inner);
  outlineRect(image, 2, 2, image.width - 4, image.height - 8, trim, 2);
  outlineRect(image, 8, 8, image.width - 16, image.height - 19, [5, 14, 30, 220], 2);
  rect(image, 6, image.height - 8, image.width - 12, 5, [4, 16, 31, 255]);
}

function drawPixelNoise(image, color, step) {
  for (let y = 13; y < image.height - 18; y += step) {
    for (let x = 13 + ((y * 3) % step); x < image.width - 14; x += step * 2) {
      rect(image, x, y, 2, 2, color);
    }
  }
}

function sparklePixel(image, x, y, size, color) {
  rect(image, x - size, y, size * 2 + 1, 1, color);
  rect(image, x, y - size, 1, size * 2 + 1, color);
}

function outlineRect(image, x, y, width, height, color, thickness = 1) {
  rect(image, x, y, width, thickness, color);
  rect(image, x, y + height - thickness, width, thickness, color);
  rect(image, x, y, thickness, height, color);
  rect(image, x + width - thickness, y, thickness, height, color);
}

function writeUiSurfaceSheet(entries) {
  const cell = 180;
  const labelHeight = 24;
  const columns = 4;
  const rows = Math.ceil(entries.length / columns);
  const sheet = new PNG({ width: columns * cell, height: rows * (cell + labelHeight) });
  rect(sheet, 0, 0, sheet.width, sheet.height, [5, 14, 30, 255]);
  entries.forEach((entry, index) => {
    const image = PNG.sync.read(fs.readFileSync(path.join(root, entry.file)));
    const scale = Math.min((cell - 18) / image.width, (cell - 34) / image.height, 1);
    const scaled = resizeNearest(image, Math.max(1, Math.floor(image.width * scale)), Math.max(1, Math.floor(image.height * scale)));
    const col = index % columns;
    const row = Math.floor(index / columns);
    const left = col * cell;
    const top = row * (cell + labelHeight);
    rect(sheet, left + 2, top + 2, cell - 4, cell + labelHeight - 4, [16, 40, 75, 255]);
    blit(sheet, scaled, left + Math.floor((cell - scaled.width) / 2), top + 10);
    drawCoverageStrip(sheet, left + 8, top + cell - 10, cell - 16, entry.name);
  });
  const file = path.join(outDir, 'ui-surface-sheet.png');
  savePng(file, sheet);
  manifestAssets.push({
    scene: 'ui',
    name: 'ui-surface-sheet',
    kind: 'contact-sheet',
    coverage: 'overview',
    source: 'generated',
    file: relative(file),
    referenceFile: null,
    x: 0,
    y: 0,
    width: sheet.width,
    height: sheet.height,
    generation: 'ui-surface-inventory-sheet',
    role: 'generated UI surface overview',
    pixelGrid: 1
  });
}

function writeReconstruction(scene, config, entries) {
  const proof = new PNG({ width: config.width, height: config.height });
  rect(proof, 0, 0, proof.width, proof.height, [5, 14, 30, 255]);
  for (const entry of entries) {
    const image = PNG.sync.read(fs.readFileSync(path.join(root, entry.file)));
    blit(proof, image, entry.x, entry.y);
  }
  const file = path.join(outDir, `${scene}-reconstruction.png`);
  savePng(file, proof);
  manifestAssets.push({
    scene,
    name: `${scene}-reconstruction`,
    kind: 'reconstruction-proof',
    coverage: 'overview',
    source: 'generated',
    file: relative(file),
    referenceFile: null,
    x: 0,
    y: 0,
    width: proof.width,
    height: proof.height,
    generation: 'component-layout-proof',
    pixelGrid: 1
  });
}

function writeContactSheet(scene, entries) {
  const cell = 190;
  const labelHeight = 24;
  const columns = 4;
  const rows = Math.ceil(entries.length / columns);
  const sheet = new PNG({ width: columns * cell, height: rows * (cell + labelHeight) });
  rect(sheet, 0, 0, sheet.width, sheet.height, [5, 14, 30, 255]);
  entries.forEach((entry, index) => {
    const image = PNG.sync.read(fs.readFileSync(path.join(root, entry.file)));
    const scale = Math.min((cell - 18) / image.width, (cell - 34) / image.height, 1);
    const scaled = resizeNearest(image, Math.max(1, Math.floor(image.width * scale)), Math.max(1, Math.floor(image.height * scale)));
    const col = index % columns;
    const row = Math.floor(index / columns);
    const left = col * cell;
    const top = row * (cell + labelHeight);
    rect(sheet, left + 2, top + 2, cell - 4, cell + labelHeight - 4, [16, 40, 75, 255]);
    blit(sheet, scaled, left + Math.floor((cell - scaled.width) / 2), top + 10);
    drawCoverageStrip(sheet, left + 8, top + cell - 10, cell - 16, entry.coverage);
  });
  const file = path.join(outDir, `${scene}-sheet.png`);
  savePng(file, sheet);
  manifestAssets.push({
    scene,
    name: `${scene}-sheet`,
    kind: 'contact-sheet',
    coverage: 'overview',
    source: 'generated',
    file: relative(file),
    referenceFile: null,
    x: 0,
    y: 0,
    width: sheet.width,
    height: sheet.height,
    generation: 'component-inventory-sheet',
    pixelGrid: 1
  });
}

function drawCoverageStrip(image, x, y, width, coverage) {
  const color = coverage.includes('occluded')
    ? [255, 132, 61, 255]
    : coverage.includes('repair') || coverage === 'selected'
      ? [255, 218, 115, 255]
      : [96, 218, 255, 255];
  rect(image, x, y, width, 8, [5, 14, 30, 255]);
  const pixels = Math.min(width - 8, coverage.length * 5);
  for (let index = 0; index < pixels; index += 7) {
    rect(image, x + 4 + index, y + 2, 4, 4, color);
  }
}

function healRectFromEdges(image, { x, y, width, height }) {
  const left = Math.max(0, Math.floor(x));
  const top = Math.max(0, Math.floor(y));
  const right = Math.min(image.width, Math.ceil(x + width));
  const bottom = Math.min(image.height, Math.ceil(y + height));
  if (left >= right || top >= bottom) return;

  for (let yy = top; yy < bottom; yy += 1) {
    for (let xx = left; xx < right; xx += 1) {
      const sample = nearestEdgeSample(image, xx, yy, left, top, right, bottom);
      const dst = (yy * image.width + xx) << 2;
      image.data[dst] = sample[0];
      image.data[dst + 1] = sample[1];
      image.data[dst + 2] = sample[2];
      image.data[dst + 3] = sample[3];
    }
  }
}

function nearestEdgeSample(image, x, y, left, top, right, bottom) {
  const candidates = [];
  if (top > 0) candidates.push({ x, y: top - 1, distance: y - top + 1 });
  if (bottom < image.height) candidates.push({ x, y: bottom, distance: bottom - y });
  if (left > 0) candidates.push({ x: left - 1, y, distance: x - left + 1 });
  if (right < image.width) candidates.push({ x: right, y, distance: right - x });
  candidates.sort((a, b) => a.distance - b.distance);
  const sample = candidates[0] ?? { x: Math.max(0, left - 1), y: Math.max(0, top - 1) };
  const idx = (sample.y * image.width + sample.x) << 2;
  return [
    image.data[idx],
    image.data[idx + 1],
    image.data[idx + 2],
    image.data[idx + 3]
  ];
}

function copyRect(target, source, x, y, width, height) {
  for (let yy = y; yy < Math.min(y + height, target.height); yy += 1) {
    for (let xx = x; xx < Math.min(x + width, target.width); xx += 1) {
      const idx = (yy * target.width + xx) << 2;
      const src = (yy * source.width + xx) << 2;
      source.data.copy(target.data, idx, src, src + 4);
    }
  }
}

function rect(image, x, y, width, height, color) {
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

function savePng(file, image) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, PNG.sync.write(image));
}

function relative(file) {
  return path.relative(root, file).replaceAll(path.sep, '/');
}
