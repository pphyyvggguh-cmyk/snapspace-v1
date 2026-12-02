import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateParticleInstances,
  getDefaultParticleConfig,
} from './particles';

test('particle generator returns empty list when disabled or preset is none', () => {
  const disabled = { ...getDefaultParticleConfig('ferrari-sparks'), enabled: false };
  assert.equal(generateParticleInstances(disabled).length, 0);
  assert.equal(generateParticleInstances(getDefaultParticleConfig('none')).length, 0);
});

test('particle generator produces deterministic coordinates and scales with density and intensity', () => {
  const cfg = getDefaultParticleConfig('frieren-petals');
  const run1 = generateParticleInstances(cfg);
  const run2 = generateParticleInstances(cfg);
  assert.deepEqual(run1, run2);
  assert.ok(run1.length >= 10);

  const denser = generateParticleInstances({ ...cfg, density: 60, intensity: 1 });
  assert.ok(denser.length > run1.length);
});
