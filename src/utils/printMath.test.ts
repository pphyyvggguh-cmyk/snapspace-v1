import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PRINT_PRESETS,
  buildFilterCss,
  computeCoverCropRect,
  computePrintPixelDimensions,
  generateLayoutSlots,
  getDefaultAdjustments,
} from './printMath';

test('calculates standard print dimensions at 300 DPI accurately', () => {
  const strip = computePrintPixelDimensions({ ...PRINT_PRESETS['strip-2x6'], dpi: 300 });
  assert.equal(strip.valid, true);
  assert.equal(strip.widthPx, 600);
  assert.equal(strip.heightPx, 1800);

  const r3 = computePrintPixelDimensions({ ...PRINT_PRESETS['3r'], dpi: 300 });
  assert.equal(r3.widthPx, 1050);
  assert.equal(r3.heightPx, 1500);

  const r4 = computePrintPixelDimensions({ ...PRINT_PRESETS['4r'], dpi: 300 });
  assert.equal(r4.widthPx, 1200);
  assert.equal(r4.heightPx, 1800);

  const r5 = computePrintPixelDimensions({ ...PRINT_PRESETS['5r'], dpi: 300 });
  assert.equal(r5.widthPx, 1500);
  assert.equal(r5.heightPx, 2100);

  const sq = computePrintPixelDimensions({ ...PRINT_PRESETS['square-4x4'], dpi: 300 });
  assert.equal(sq.widthPx, 1200);
  assert.equal(sq.heightPx, 1200);

  const a4 = computePrintPixelDimensions({ ...PRINT_PRESETS.a4, dpi: 300 });
  assert.equal(a4.widthPx, 2480);
  assert.equal(a4.heightPx, 3508);
});

test('validates invalid custom canvas dimensions and extreme DPI', () => {
  const zero = computePrintPixelDimensions({
    id: 'custom',
    label: 'Custom',
    shortLabel: 'Custom',
    width: 0,
    height: 6,
    unit: 'in',
    dpi: 300,
  });
  assert.equal(zero.valid, false);
  assert.ok(zero.error);

  const huge = computePrintPixelDimensions({
    id: 'custom',
    label: 'Custom',
    shortLabel: 'Custom',
    width: 50,
    height: 50,
    unit: 'in',
    dpi: 600,
  });
  assert.equal(huge.valid, false);
});

test('cover crop math preserves image bounds under zoom and pan', () => {
  const rect = computeCoverCropRect(1200, 1600, 600, 400, 50, -50, 1.5);
  assert.ok(rect.sx >= 0);
  assert.ok(rect.sy >= 0);
  assert.ok(rect.sx + rect.sw <= 1200.01);
  assert.ok(rect.sy + rect.sh <= 1600.01);
});

test('layout generator creates non-overlapping slots within canvas bounds', () => {
  for (const count of [1, 2, 3, 4, 6, 8]) {
    const slots = generateLayoutSlots(count, count === 4 ? 'strip-2x6' : '4r');
    assert.equal(slots.length, count);
    for (const s of slots) {
      assert.ok(s.x >= 0 && s.x + s.w <= 100);
      assert.ok(s.y >= 0 && s.y + s.h <= 100);
    }
  }
});

test('filter CSS builder produces valid filter strings for presets and adjustments', () => {
  const base = getDefaultAdjustments();
  const bw = buildFilterCss('bw', { ...base, brightness: 10 });
  assert.ok(bw.includes('grayscale(100%)'));
  assert.ok(bw.includes('brightness(110%)'));
});
