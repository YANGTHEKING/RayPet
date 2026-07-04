import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { PNG } from 'pngjs';

const manifestUrl = new URL('../public/assets/reference-slices/manifest.json', import.meta.url);

test('reference component slices cover all three target screens', () => {
  assert.equal(existsSync(manifestUrl), true, 'reference slice manifest should exist');
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));

  const expected = {
    day: { width: 993, height: 906, minimumParts: 14 },
    setup: { width: 1487, height: 1058, minimumParts: 24 },
    night: { width: 1487, height: 1058, minimumParts: 18 }
  };

  for (const [scene, spec] of Object.entries(expected)) {
    const sceneAssets = manifest.assets.filter((asset) => asset.scene === scene);
    assert.ok(sceneAssets.length >= spec.minimumParts, `${scene} should have a useful component inventory`);
    assert.ok(sceneAssets.some((asset) => asset.kind === 'contact-sheet'), `${scene} should have a contact sheet`);
    assert.ok(sceneAssets.some((asset) => asset.kind === 'reconstruction-proof'), `${scene} should have a reconstruction proof`);

    const proof = sceneAssets.find((asset) => asset.kind === 'reconstruction-proof');
    assert.equal(proof.width, spec.width);
    assert.equal(proof.height, spec.height);
    assert.equal(existsSync(new URL(`../${proof.file}`, import.meta.url)), true, `${scene} reconstruction should exist`);
  }

  assert.ok(
    manifest.assets.some((asset) => asset.coverage.includes('occluded') || asset.coverage === 'partially-occluded'),
    'manifest should mark components that need completion or regeneration'
  );
});

test('reference slices are real pixel image files with expected dimensions', () => {
  const manifest = JSON.parse(readFileSync(manifestUrl, 'utf8'));
  const samples = [
    'day/practice-room.png',
    'setup/top-hud.png',
    'setup/start-button.png',
    'night/stage-field.png',
    'night/director-panel.png'
  ];

  for (const suffix of samples) {
    const asset = manifest.assets.find((item) => item.file.endsWith(suffix));
    assert.ok(asset, `${suffix} should be listed in manifest`);
    const url = new URL(`../${asset.file}`, import.meta.url);
    assert.equal(existsSync(url), true, `${suffix} should exist`);
    const png = PNG.sync.read(readFileSync(url));
    assert.equal(png.width, asset.width);
    assert.equal(png.height, asset.height);
    assert.ok(countOpaquePixels(png) > png.width * png.height * 0.6, `${suffix} should contain visible pixels`);
  }
});

function countOpaquePixels(png) {
  let count = 0;
  for (let index = 3; index < png.data.length; index += 4) {
    if (png.data[index] > 0) count += 1;
  }
  return count;
}
