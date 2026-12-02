import test from 'node:test';
import assert from 'node:assert/strict';
import { SAMPLE_PHOTOS, THEMES } from '../data/themes';
import {
  ANIME_COLLECTIONS,
  DEFAULT_F1_ROSTERS,
  SONG_COLLECTIONS,
} from '../data/fanCollections';
import { getStickerById, getStickerPreviewUrl } from '../data/stickers';
import {
  applySongThemeToProject,
  applyThemeToProject,
  createDefaultProject,
  createHistory,
  normalizeProject,
  pushHistory,
  redoHistory,
  undoHistory,
} from './projectFactory';

test('applies Ferrari and Frieren themes preserving photo assignments and particles', () => {
  const base = createDefaultProject(SAMPLE_PHOTOS, 'strip-2x6', 300, false);
  const ferrari = THEMES.find((t) => t.id === 'f1-ferrari')!;
  const applied = applyThemeToProject(
    base,
    ferrari,
    SAMPLE_PHOTOS,
    '4r',
    'white-editorial',
    'tech-grid'
  );

  assert.equal(applied.themeId, 'f1-ferrari');
  assert.equal(applied.accentColor, '#DC0000');
  assert.equal(applied.format.id, '4r');
  assert.equal(applied.slots.length, 4);
  assert.equal(applied.slots[0].photoId, SAMPLE_PHOTOS[0].id);
  assert.equal(applied.particles.preset, 'ferrari-sparks');
  assert.equal(applied.particles.enabled, true);
  assert.equal(applied.frame.borderColor, '#FFFFFF');
  assert.equal(applied.background.patternId, 'grid');

  const frieren = THEMES.find((t) => t.id === 'anime-frieren')!;
  const appliedFrieren = applyThemeToProject(applied, frieren, SAMPLE_PHOTOS, 'scrap');
  assert.equal(appliedFrieren.slots.length, 3);
  assert.equal(appliedFrieren.accentColor, '#6C8B74');
  assert.equal(appliedFrieren.particles.preset, 'frieren-petals');
});

test('all fan themes, songs, and anime character stickers resolve without dangling IDs', () => {
  for (const theme of THEMES) {
    for (const sid of theme.themeStickerIds) {
      assert.ok(
        getStickerById(sid),
        `Missing sticker "${sid}" referenced by theme.themeStickerIds in "${theme.id}"`
      );
    }
    for (const def of theme.defaultStickers) {
      assert.ok(
        getStickerById(def.stickerId),
        `Missing sticker "${def.stickerId}" referenced by theme.defaultStickers in "${theme.id}"`
      );
    }
  }

  assert.equal(SONG_COLLECTIONS.length, 17);
  for (const song of SONG_COLLECTIONS) {
    for (const sid of song.stickerIds) {
      assert.ok(
        getStickerById(sid),
        `Missing sticker "${sid}" referenced by song.stickerIds in "${song.id}"`
      );
    }
    for (const def of song.defaultStickers) {
      assert.ok(
        getStickerById(def.stickerId),
        `Missing sticker "${def.stickerId}" referenced by song.defaultStickers in "${song.id}"`
      );
    }
  }

  const frierenCol = ANIME_COLLECTIONS.find((c) => c.id === 'frieren')!;
  assert.equal(frierenCol.characters.length, 6);
  for (const eqId of frierenCol.equipmentStickerIds) {
    assert.ok(getStickerById(eqId), `Missing equipment sticker "${eqId}"`);
  }
  for (const ch of frierenCol.characters) {
    assert.ok(getStickerById(ch.weaponStickerId), `Missing weapon sticker for "${ch.id}"`);
    assert.ok(ch.variations.length >= 3, `Expected variations for "${ch.id}"`);
    for (const v of ch.variations) {
      assert.ok(
        getStickerById(v.stickerId),
        `Missing character variation "${v.stickerId}" for "${ch.id}"`
      );
    }
  }
});

test('applySongThemeToProject wires song palette, particles, caption, and stickers', () => {
  const base = createDefaultProject(SAMPLE_PHOTOS, 'strip-2x6', 300, false);
  const moon = SONG_COLLECTIONS.find((s) => s.id === 'song-bruno-moon')!;
  const applied = applySongThemeToProject(base, moon, SAMPLE_PHOTOS);

  assert.equal(applied.songId, 'song-bruno-moon');
  assert.equal(applied.themeId, 'music-bruno');
  assert.equal(applied.accentColor, '#FDE68A');
  assert.equal(applied.texts[0].text, 'Bruno Mars — Talking to the Moon');
  assert.ok(applied.stickers.length >= 2);
});

test('getStickerPreviewUrl dynamically reflects editable F1 driver roster & renders crisp fan SVGs', () => {
  const carDef = getStickerById('car-ferrari')!;
  const carUrl = getStickerPreviewUrl(carDef, undefined, undefined, DEFAULT_F1_ROSTERS)!;
  assert.ok(carUrl.startsWith('data:image/svg+xml'));

  const frierenDef = getStickerById('char-frieren-chibi')!;
  const frierenUrl = getStickerPreviewUrl(frierenDef, undefined, undefined, DEFAULT_F1_ROSTERS)!;
  assert.ok(frierenUrl.startsWith('data:image/svg+xml'));

  const customRosters = DEFAULT_F1_ROSTERS.map((d) =>
    d.id === 'ferrari-leclerc' ? { ...d, name: 'Test Driver', number: '99' } : d
  );
  const driverDef = getStickerById('driver-ferrari-1')!;
  const driverUrl = getStickerPreviewUrl(driverDef, undefined, undefined, customRosters)!;
  assert.ok(driverUrl.startsWith('data:image/svg+xml'));
  const decoded = driverUrl.includes(';base64,')
    ? Buffer.from(driverUrl.split(';base64,')[1], 'base64').toString('utf8')
    : decodeURIComponent(driverUrl.split(',')[1] || '');
  assert.ok(decoded.includes('99'));
  assert.ok(decoded.toLowerCase().includes('test driver') || decoded.toLowerCase().includes('driver'));
});

test('normalizeProject fills missing particles for legacy saved projects', () => {
  const base = createDefaultProject(SAMPLE_PHOTOS, '4r', 300, false);
  const legacy = { ...base, particles: undefined } as unknown as typeof base;
  const normalized = normalizeProject(legacy);
  assert.equal(normalized.particles.enabled, false);
  assert.equal(normalized.particles.preset, 'none');
  assert.equal(normalized.songId, null);
});

test('undo and redo history preserves clean state transitions', () => {
  let h = createHistory(1);
  h = pushHistory(h, 2);
  h = pushHistory(h, 3);
  assert.equal(h.present, 3);

  h = undoHistory(h);
  assert.equal(h.present, 2);
  h = undoHistory(h);
  assert.equal(h.present, 1);
  h = redoHistory(h);
  assert.equal(h.present, 2);
});

