import assert from 'node:assert/strict';
import {
  buildOutputFilename,
  calcSavingsPct,
  extensionForFormat,
  formatBytes,
  isHeicFilename,
  PRESET_CONFIGS,
} from './imageBatch.ts';

assert.equal(extensionForFormat('image/jpeg'), 'jpg');
assert.equal(extensionForFormat('image/webp'), 'webp');
assert.equal(extensionForFormat('image/png'), 'png');

assert.equal(buildOutputFilename('IMG_4021.HEIC', 'image/jpeg'), 'IMG_4021.jpg');
assert.equal(buildOutputFilename('edevlet vesikalik.PNG', 'image/webp'), 'edevlet-vesikalik.webp');
assert.equal(isHeicFilename('tatil.HEIC'), true);
assert.equal(isHeicFilename('photo.heif'), true);
assert.equal(isHeicFilename('logo.png'), false);

assert.equal(calcSavingsPct(1_000_000, 150_000), 85);
assert.equal(calcSavingsPct(100, 120), 0);
assert.equal(formatBytes(512), '512 B');
assert.equal(formatBytes(185 * 1024), '185 KB');
assert.equal(formatBytes(3_145_728), '3.00 MB');
assert.equal(PRESET_CONFIGS.edevlet.targetKb, 180);

console.log('imageBatch.test.ts: all assertions passed');
