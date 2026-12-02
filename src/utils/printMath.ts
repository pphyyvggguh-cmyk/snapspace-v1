import {
  FilterPresetId,
  PhotoAdjustments,
  PhotoSlot,
  PrintFormatSpec,
  PrintPresetId,
  PrintUnit,
} from '../types/snapspace';

export const PRINT_PRESETS: Record<
  Exclude<PrintPresetId, 'custom'>,
  Omit<PrintFormatSpec, 'dpi'>
> = {
  'strip-2x6': {
    id: 'strip-2x6',
    label: 'Photo Strip (2 x 6 in)',
    shortLabel: '2x6 Strip',
    width: 2,
    height: 6,
    unit: 'in',
  },
  '3r': {
    id: '3r',
    label: '3R (3.5 x 5 in)',
    shortLabel: '3R',
    width: 3.5,
    height: 5,
    unit: 'in',
  },
  '4r': {
    id: '4r',
    label: '4R (4 x 6 in)',
    shortLabel: '4R',
    width: 4,
    height: 6,
    unit: 'in',
  },
  '5r': {
    id: '5r',
    label: '5R (5 x 7 in)',
    shortLabel: '5R',
    width: 5,
    height: 7,
    unit: 'in',
  },
  'square-4x4': {
    id: 'square-4x4',
    label: 'Square (4 x 4 in)',
    shortLabel: '4x4 Square',
    width: 4,
    height: 4,
    unit: 'in',
  },
  a4: {
    id: 'a4',
    label: 'A4 (21 x 29.7 cm)',
    shortLabel: 'A4',
    width: 21,
    height: 29.7,
    unit: 'cm',
  },
};

export function toInches(value: number, unit: PrintUnit): number {
  if (!Number.isFinite(value) || value <= 0) return 0;
  switch (unit) {
    case 'in':
      return value;
    case 'cm':
      return value / 2.54;
    case 'mm':
      return value / 25.4;
  }
}

export function fromInches(inches: number, unit: PrintUnit): number {
  switch (unit) {
    case 'in':
      return inches;
    case 'cm':
      return inches * 2.54;
    case 'mm':
      return inches * 25.4;
  }
}

export interface PixelDimensionsResult {
  widthPx: number;
  heightPx: number;
  widthIn: number;
  heightIn: number;
  aspectRatio: number;
  valid: boolean;
  error?: string;
}

export function computePrintPixelDimensions(
  spec: PrintFormatSpec
): PixelDimensionsResult {
  const { width, height, unit, dpi } = spec;
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return {
      widthPx: 0,
      heightPx: 0,
      widthIn: 0,
      heightIn: 0,
      aspectRatio: 1,
      valid: false,
      error: 'Width and height must be positive numbers.',
    };
  }
  if (!Number.isFinite(dpi) || dpi < 72 || dpi > 1200) {
    return {
      widthPx: 0,
      heightPx: 0,
      widthIn: 0,
      heightIn: 0,
      aspectRatio: 1,
      valid: false,
      error: 'DPI must be between 72 and 1200.',
    };
  }

  const widthIn = toInches(width, unit);
  const heightIn = toInches(height, unit);
  const widthPx = Math.round(widthIn * dpi);
  const heightPx = Math.round(heightIn * dpi);

  if (widthPx < 100 || heightPx < 100) {
    return {
      widthPx,
      heightPx,
      widthIn,
      heightIn,
      aspectRatio: widthIn / heightIn,
      valid: false,
      error: 'Canvas size is too small for printing (minimum 100px).',
    };
  }
  if (widthPx > 12000 || heightPx > 12000) {
    return {
      widthPx,
      heightPx,
      widthIn,
      heightIn,
      aspectRatio: widthIn / heightIn,
      valid: false,
      error: 'Canvas exceeds maximum browser export limit (12,000px). Lower DPI or size.',
    };
  }

  return {
    widthPx,
    heightPx,
    widthIn,
    heightIn,
    aspectRatio: widthIn / heightIn,
    valid: true,
  };
}

export function getDefaultAdjustments(): PhotoAdjustments {
  return {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    temperature: 0,
    blur: 0,
    vignette: 0,
    grain: 0,
    fade: 0,
  };
}

export function buildFilterCss(
  preset: FilterPresetId,
  adj: PhotoAdjustments
): string {
  let brightness = 100 + adj.brightness;
  let contrast = 100 + adj.contrast;
  let saturate = 100 + adj.saturation;
  let sepia = 0;
  let grayscale = 0;
  let hueRotate = adj.temperature * 0.4;

  switch (preset) {
    case 'bw':
      grayscale = 100;
      contrast += 12;
      break;
    case 'vintage':
      sepia = 38;
      contrast -= 5;
      brightness += 4;
      saturate -= 15;
      break;
    case 'film':
      contrast += 8;
      saturate += 10;
      sepia = 10;
      break;
    case 'warm':
      sepia = 18;
      saturate += 12;
      brightness += 3;
      break;
    case 'cool':
      hueRotate -= 10;
      saturate -= 8;
      contrast += 5;
      break;
    case 'soft':
      brightness += 7;
      contrast -= 12;
      saturate -= 6;
      break;
    case 'fade':
      contrast -= 18;
      brightness += 8;
      saturate -= 18;
      break;
    case 'retro':
      sepia = 26;
      contrast += 14;
      saturate += 15;
      break;
    case 'grain':
      contrast += 10;
      saturate -= 12;
      break;
    case 'cinematic':
      contrast += 16;
      saturate -= 10;
      hueRotate -= 4;
      break;
    case 'original':
    default:
      break;
  }

  if (adj.temperature > 0) {
    sepia = Math.min(100, sepia + adj.temperature * 0.55);
  }
  if (adj.fade > 0) {
    contrast = Math.max(40, contrast - adj.fade * 0.25);
    brightness = Math.min(160, brightness + adj.fade * 0.12);
  }

  const parts = [
    `brightness(${Math.max(20, brightness)}%)`,
    `contrast(${Math.max(30, contrast)}%)`,
    `saturate(${Math.max(0, saturate)}%)`,
  ];
  if (grayscale > 0) parts.push(`grayscale(${grayscale}%)`);
  if (sepia > 0) parts.push(`sepia(${sepia}%)`);
  if (Math.abs(hueRotate) > 0.5) parts.push(`hue-rotate(${hueRotate.toFixed(1)}deg)`);
  if (adj.blur > 0) parts.push(`blur(${adj.blur.toFixed(1)}px)`);

  return parts.join(' ');
}

export interface CropDrawRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Computes source rectangle for cover-fitting an image into a slot with panX/panY (-100..100) and zoom (1..3).
 */
export function computeCoverCropRect(
  imgW: number,
  imgH: number,
  slotW: number,
  slotH: number,
  panX: number,
  panY: number,
  zoom: number
): CropDrawRect {
  const safeImgW = Math.max(1, imgW);
  const safeImgH = Math.max(1, imgH);
  const safeSlotW = Math.max(1, slotW);
  const safeSlotH = Math.max(1, slotH);
  const safeZoom = Math.max(1, Math.min(4, zoom || 1));

  const imgRatio = safeImgW / safeImgH;
  const slotRatio = safeSlotW / safeSlotH;

  let baseW = safeImgW;
  let baseH = safeImgH;

  if (imgRatio > slotRatio) {
    baseW = safeImgH * slotRatio;
    baseH = safeImgH;
  } else {
    baseW = safeImgW;
    baseH = safeImgW / slotRatio;
  }

  const sw = baseW / safeZoom;
  const sh = baseH / safeZoom;

  const maxOffsetX = Math.max(0, (safeImgW - sw) / 2);
  const maxOffsetY = Math.max(0, (safeImgH - sh) / 2);

  const clampedPanX = Math.max(-100, Math.min(100, panX || 0)) / 100;
  const clampedPanY = Math.max(-100, Math.min(100, panY || 0)) / 100;

  const centerX = safeImgW / 2 - clampedPanX * maxOffsetX;
  const centerY = safeImgH / 2 - clampedPanY * maxOffsetY;

  const sx = Math.max(0, Math.min(safeImgW - sw, centerX - sw / 2));
  const sy = Math.max(0, Math.min(safeImgH - sh, centerY - sh / 2));

  return { sx, sy, sw, sh };
}

/**
 * Generates clean, mathematically spaced photo slots for 1, 2, 3, 4, 6, or 8 photos.
 */
export function generateLayoutSlots(
  count: number,
  formatId: PrintPresetId,
  paddingPct = 6,
  spacingPct = 2.5,
  existingPhotoIds: (string | null)[] = []
): PhotoSlot[] {
  const isStrip = formatId === 'strip-2x6';
  const bottomReserve = isStrip ? 14 : 10; // Space for theme footer / date stamp
  const topReserve = paddingPct;
  const availW = 100 - paddingPct * 2;
  const availH = 100 - topReserve - bottomReserve;

  let cols = 1;
  let rows = 1;

  if (isStrip) {
    cols = count >= 6 ? 2 : 1;
    rows = Math.ceil(count / cols);
  } else if (count === 1) {
    cols = 1;
    rows = 1;
  } else if (count === 2) {
    cols = formatId === 'square-4x4' ? 2 : 1;
    rows = formatId === 'square-4x4' ? 1 : 2;
  } else if (count === 3) {
    cols = 1;
    rows = 3;
  } else if (count === 4) {
    cols = 2;
    rows = 2;
  } else if (count === 6) {
    cols = 2;
    rows = 3;
  } else if (count === 8) {
    cols = 2;
    rows = 4;
  } else {
    cols = Math.ceil(Math.sqrt(count));
    rows = Math.ceil(count / cols);
  }

  const slotW = (availW - spacingPct * (cols - 1)) / cols;
  const slotH = (availH - spacingPct * (rows - 1)) / rows;

  const slots: PhotoSlot[] = [];
  for (let i = 0; i < count; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    slots.push({
      id: `slot-${i + 1}`,
      x: Number((paddingPct + col * (slotW + spacingPct)).toFixed(2)),
      y: Number((topReserve + row * (slotH + spacingPct)).toFixed(2)),
      w: Number(slotW.toFixed(2)),
      h: Number(slotH.toFixed(2)),
      rotation: 0,
      borderRadius: 2,
      photoId: existingPhotoIds[i] ?? null,
      panX: 0,
      panY: 36,
      zoom: 1,
      photoRotation: 0,
    });
  }

  return slots;
}
