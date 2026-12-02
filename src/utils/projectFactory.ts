import { THEMES, getThemeById } from '../data/themes';
import {
  PhotoAsset,
  PrintPresetId,
  ProjectDocument,
  SongMiniTheme,
  ThemePack,
} from '../types/snapspace';
import { getDefaultParticleConfig } from './particles';
import {
  PRINT_PRESETS,
  generateLayoutSlots,
  getDefaultAdjustments,
} from './printMath';

let idSeq = 1;
export function uid(prefix = 'id'): string {
  idSeq += 1;
  return `${prefix}-${Date.now().toString(36)}-${idSeq}`;
}

export function normalizeProject(project: ProjectDocument): ProjectDocument {
  return {
    ...project,
    songId: project.songId ?? null,
    particles: project.particles ?? getDefaultParticleConfig('none'),
  };
}

export function createDefaultProject(
  photos: PhotoAsset[],
  formatId: PrintPresetId = 'strip-2x6',
  dpi = 300,
  isCustomStudio = false
): ProjectDocument {
  const preset =
    formatId === 'custom' ? PRINT_PRESETS['4r'] : PRINT_PRESETS[formatId];
  const slotCount = isCustomStudio ? 2 : 4;
  const photoIds = photos.map((p) => p.id);

  return {
    id: uid('proj'),
    name: isCustomStudio ? 'Custom Layout' : 'Snapspace Strip',
    themeId: isCustomStudio ? null : 'basic-minimal',
    accentColor: '#C4A574',
    format: { ...preset, dpi },
    isCustomStudio,
    slots: generateLayoutSlots(slotCount, formatId, 6.5, 2.5, photoIds),
    filter: 'original',
    adjustments: getDefaultAdjustments(),
    frame: {
      borderColor: '#FFFFFF',
      borderThickness: isCustomStudio ? 3 : 2,
      borderRadius: 4,
      innerBorderColor: '#E5E1DB',
      innerBorderWidth: 0,
      shadow: isCustomStudio ? 6 : 0,
      padding: 6.5,
      spacing: 2.5,
      filmStyle: 'none',
    },
    background: {
      type: 'solid',
      color: '#FFFFFF',
      gradientFrom: '#FFFFFF',
      gradientTo: '#F6F4F0',
      gradientAngle: 180,
      patternId: 'none',
      patternColor: '#E5E1DB',
    },
    particles: getDefaultParticleConfig('none'),
    texts: isCustomStudio
      ? []
      : [
          {
            id: uid('txt'),
            text: 'SNAPSPACE STUDIO',
            x: 50,
            y: 93.5,
            fontFamily: 'Plus Jakarta Sans',
            fontSize: 15,
            color: '#202020',
            align: 'center',
            letterSpacing: 3,
            rotation: 0,
            shadow: false,
            outlineColor: '#FFFFFF',
            outlineWidth: 0,
            bold: true,
            italic: false,
          },
        ],
    stickers: [],
    decorations: [],
    updatedAt: Date.now(),
  };
}

export function applyThemeToProject(
  current: ProjectDocument,
  theme: ThemePack,
  photos: PhotoAsset[],
  variantId?: string,
  frameVariantId?: string,
  backgroundVariantId?: string
): ProjectDocument {
  const variant =
    theme.layouts.find((l) => l.id === variantId) || theme.layouts[0];
  const formatId = variant ? variant.formatId : theme.defaultFormatId;
  const preset =
    formatId === 'custom' ? PRINT_PRESETS['4r'] : PRINT_PRESETS[formatId];

  const existingPhotoIds = current.slots.map((s) => s.photoId);
  const poolIds = photos.map((p) => p.id);
  const mergedPhotoIds: (string | null)[] = [];
  const count = variant ? variant.slotCount : 4;

  for (let i = 0; i < count; i++) {
    mergedPhotoIds.push(existingPhotoIds[i] || poolIds[i % Math.max(1, poolIds.length)] || null);
  }

  const chosenFrameVariant = frameVariantId
    ? theme.frameVariants.find((fv) => fv.id === frameVariantId)
    : undefined;
  const mergedFrame = chosenFrameVariant
    ? { ...theme.frame, ...chosenFrameVariant.frame }
    : { ...theme.frame };

  const chosenBgVariant = backgroundVariantId
    ? theme.backgroundVariants.find((bv) => bv.id === backgroundVariantId)
    : undefined;
  const mergedBg = chosenBgVariant
    ? { ...theme.background, ...chosenBgVariant.background }
    : { ...theme.background };

  const slots = variant?.customSlots
    ? variant.customSlots.map((cs, idx) => ({
        ...cs,
        photoId: mergedPhotoIds[idx] ?? null,
      }))
    : generateLayoutSlots(
        count,
        formatId,
        mergedFrame.padding,
        mergedFrame.spacing,
        mergedPhotoIds
      );

  return {
    ...current,
    name: `${theme.name} · ${variant?.label || 'Print'}`,
    themeId: theme.id,
    songId: null,
    accentColor: theme.accentColor,
    isCustomStudio: false,
    format: { ...preset, dpi: current.format.dpi || 300 },
    slots,
    filter: theme.filter,
    adjustments: { ...getDefaultAdjustments(), ...theme.adjustments },
    frame: mergedFrame,
    background: mergedBg,
    particles: { ...theme.particles },
    decorations: theme.decorations.map((d) => ({ ...d, id: uid('deco') })),
    texts: theme.defaultTexts.map((t) => ({ ...t, id: uid('txt') })),
    stickers: theme.defaultStickers.map((s) => ({ ...s, id: uid('stk') })),
    updatedAt: Date.now(),
  };
}

export function applySongThemeToProject(
  current: ProjectDocument,
  song: SongMiniTheme,
  photos: PhotoAsset[],
  variantId?: string
): ProjectDocument {
  const parentArtist = getThemeById(song.artistThemeId) || THEMES.find((t) => t.category === 'Music') || THEMES[0];
  const baseApplied = applyThemeToProject(current, parentArtist, photos, variantId);
  const textColor = song.previewText || '#202020';

  return {
    ...baseApplied,
    name: `${song.artistName} — ${song.title}`,
    themeId: parentArtist.id,
    songId: song.id,
    accentColor: song.accentColor,
    filter: song.filter,
    frame: { ...baseApplied.frame, ...song.frame },
    background: { ...song.background },
    particles: { ...song.particles },
    decorations: song.decorations.map((d) => ({ ...d, id: uid('deco') })),
    texts: [
      {
        id: uid('txt'),
        text: song.captionText,
        x: 50,
        y: 94.8,
        fontFamily: song.fontFamily,
        fontSize: 14,
        color: textColor,
        align: 'center',
        letterSpacing: 1,
        rotation: 0,
        shadow: false,
        outlineColor: '#FFFFFF',
        outlineWidth: 0,
        bold: true,
        italic: false,
      },
    ],
    stickers: song.defaultStickers.map((s) => ({ ...s, id: uid('stk') })),
    updatedAt: Date.now(),
  };
}

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
}

export function createHistory<T>(initial: T): HistoryState<T> {
  return { past: [], present: initial, future: [] };
}

export function pushHistory<T>(state: HistoryState<T>, next: T, max = 25): HistoryState<T> {
  const past = [...state.past, state.present].slice(-max);
  return { past, present: next, future: [] };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  const past = state.past.slice(0, -1);
  return {
    past,
    present: previous,
    future: [state.present, ...state.future],
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  const future = state.future.slice(1);
  return {
    past: [...state.past, state.present],
    present: next,
    future,
  };
}

export function getInitialFeaturedTheme(): ThemePack {
  return THEMES[0];
}
