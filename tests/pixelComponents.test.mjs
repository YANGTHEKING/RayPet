import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PNG } from 'pngjs';

const manifestUrl = new URL('../public/assets/pixel-components/manifest.json', import.meta.url);
const stylesUrl = new URL('../src/styles.css', import.meta.url);

test('runtime pixel components are organized for all target scenes', () => {
  assert.equal(existsSync(manifestUrl), true, 'pixel component manifest should exist');
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));

  assert.equal(manifest.sourceManifest, 'public/assets/reference-slices/manifest.json');
  assert.ok(manifest.method.includes('fixed pixel grid'));

  const expectedScenes = {
    day: { width: 993, height: 906, minimumParts: 14 },
    setup: { width: 1487, height: 1058, minimumParts: 25 },
    night: { width: 1487, height: 1058, minimumParts: 18 }
  };

  for (const [scene, spec] of Object.entries(expectedScenes)) {
    const sceneAssets = manifest.assets.filter((asset) => asset.scene === scene);
    assert.ok(sceneAssets.length >= spec.minimumParts, `${scene} should include component PNGs`);
    assert.ok(sceneAssets.some((asset) => asset.kind === 'contact-sheet'), `${scene} needs a contact sheet`);
    assert.ok(sceneAssets.some((asset) => asset.kind === 'reconstruction-proof'), `${scene} needs a reconstruction proof`);

    const proof = sceneAssets.find((asset) => asset.kind === 'reconstruction-proof');
    assert.equal(proof.width, spec.width);
    assert.equal(proof.height, spec.height);
    assert.equal(existsSync(new URL(`../${proof.file}`, import.meta.url)), true, `${scene} proof should exist`);
  }

  assert.ok(
    manifest.assets.some((asset) => asset.file === 'public/assets/pixel-components/setup/style-card-healing-idle.png'),
    'healing style card should have a repaired idle-state pixel asset'
  );
  assert.ok(
    manifest.assets.some((asset) => asset.file === 'public/assets/pixel-components/ui/selection-check.png'),
    'selection marker should be a pixel image asset'
  );
  assert.ok(
    manifest.assets.some((asset) => asset.file === 'public/assets/pixel-components/ui-surface-sheet.png'),
    'generated UI surfaces should have a contact sheet'
  );
  assert.deepEqual(manifest.repairQueue, [], 'pixel component repair queue should be empty after build-time repair');
  assert.ok(manifest.completedRepairs.length >= 6, 'manifest should document completed occlusion and state repairs');
  assert.ok(
    manifest.completedRepairs.some((asset) => asset.scene === 'setup' && asset.name === 'style-card-healing'),
    'selected healing card should be documented as a completed state repair'
  );
});

test('remaining app UI uses generated pixel surface PNGs', () => {
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));
  const css = readFileSync(stylesUrl, 'utf8');
  const requiredSurfaces = [
    'panel-frame',
    'modal-frame',
    'card-frame',
    'memory-card-frame',
    'share-card-frame',
    'button-primary',
    'button-secondary',
    'input-frame',
    'list-row',
    'stat-tile',
    'page-bg',
    'meter-track',
    'meter-fill',
    'pip-empty',
    'pip-filled'
  ];

  for (const name of requiredSurfaces) {
    const asset = manifest.assets.find((item) => item.scene === 'ui' && item.name === name);
    assert.ok(asset, `${name} should be listed in the pixel component manifest`);
    assert.equal(existsSync(new URL(`../${asset.file}`, import.meta.url)), true, `${name} should exist`);
    assert.match(css, new RegExp(`/assets/pixel-components/ui/${name}\\.png`), `${name} should be wired into CSS`);
    const png = PNG.sync.read(readFileSync(new URL(`../${asset.file}`, import.meta.url)));
    assert.ok(countOpaquePixels(png) > png.width * png.height * 0.2, `${name} should contain visible pixels`);
  }
});

test('pixel components use palette-snapped block rendering', () => {
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));
  const samples = [
    'setup/top-hud.png',
    'setup/style-card-healing-idle.png',
    'setup/start-button.png',
    'night/stage-ray.png',
    'night/director-panel.png',
    'day/practice-room.png'
  ];

  for (const suffix of samples) {
    const asset = manifest.assets.find((item) => item.file.endsWith(suffix));
    assert.ok(asset, `${suffix} should be listed in manifest`);
    const url = new URL(`../${asset.file}`, import.meta.url);
    assert.equal(existsSync(url), true, `${suffix} should exist`);
    const png = PNG.sync.read(readFileSync(url));
    assert.equal(png.width, asset.width);
    assert.equal(png.height, asset.height);
    assert.ok(countOpaquePixels(png) > png.width * png.height * 0.35, `${suffix} should contain visible pixels`);
    assertBlockGrid(png, asset.pixelGrid, suffix);
  }
});

function assertBlockGrid(png, grid, label) {
  if (grid <= 1) return;
  for (let y = 0; y < png.height; y += grid) {
    for (let x = 0; x < png.width; x += grid) {
      const expected = pixelAt(png, x, y);
      for (let yy = y; yy < Math.min(y + grid, png.height); yy += 1) {
        for (let xx = x; xx < Math.min(x + grid, png.width); xx += 1) {
          assert.deepEqual(pixelAt(png, xx, yy), expected, `${label} should keep ${grid}px pixel blocks`);
        }
      }
    }
  }
}

function pixelAt(png, x, y) {
  const index = (y * png.width + x) << 2;
  return [
    png.data[index],
    png.data[index + 1],
    png.data[index + 2],
    png.data[index + 3]
  ];
}

function countOpaquePixels(png) {
  let count = 0;
  for (let index = 3; index < png.data.length; index += 4) {
    if (png.data[index] > 0) count += 1;
  }
  return count;
}
