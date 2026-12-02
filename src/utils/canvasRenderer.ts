import { jsPDF } from 'jspdf';
import { getStickerById, getStickerPreviewUrl } from '../data/stickers';
import {
  DecorationLayer,
  F1DriverProfile,
  ParticleConfig,
  PhotoAsset,
  PrintFormatSpec,
  PrintSheetItem,
  ProjectDocument,
} from '../types/snapspace';
import { generateParticleInstances } from './particles';
import {
  buildFilterCss,
  computeCoverCropRect,
  computePrintPixelDimensions,
} from './printMath';

export interface RenderExportOptions {
  transparentBackground?: boolean;
  includeCutGuides?: boolean;
  bleedInches?: number; // e.g. 0 or 0.125
  maxPreviewDimension?: number; // optional downscale for fast preview
  customAssetPhotos?: Record<string, string>;
  f1Rosters?: F1DriverProfile[];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${src.slice(0, 64)}`));
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPatternOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  patternId: string,
  patternColor: string,
  scale: number
) {
  if (patternId === 'none') return;
  ctx.save();
  ctx.strokeStyle = patternColor;
  ctx.fillStyle = patternColor;

  if (patternId === 'carbon-fiber') {
    const cell = Math.max(8, 14 * scale);
    for (let y = 0; y < h; y += cell) {
      for (let x = 0; x < w; x += cell) {
        const alt = (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0;
        ctx.fillStyle = alt ? 'rgba(255,255,255,0.04)' : patternColor;
        ctx.fillRect(x, y, cell * 0.85, cell * 0.45);
      }
    }
  } else if (patternId === 'grid') {
    const step = Math.max(16, 48 * scale);
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    for (let x = 0; x <= w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (patternId === 'dots' || patternId === 'paper-grain') {
    const step = patternId === 'paper-grain' ? Math.max(10, 20 * scale) : Math.max(18, 44 * scale);
    const radius = patternId === 'paper-grain' ? Math.max(1, 1.4 * scale) : Math.max(1.5, 3.2 * scale);
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'checker') {
    const size = Math.max(20, 56 * scale);
    for (let y = 0; y < h; y += size) {
      for (let x = 0; x < w; x += size) {
        if ((Math.floor(x / size) + Math.floor(y / size)) % 2 === 0) {
          ctx.fillRect(x, y, size, size);
        }
      }
    }
  } else if (patternId === 'stripes') {
    const step = Math.max(20, 52 * scale);
    ctx.lineWidth = Math.max(4, 14 * scale);
    for (let i = -h; i < w + h; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i - h * 0.4, h);
      ctx.stroke();
    }
  } else if (patternId === 'sunburst') {
    const cx = w / 2;
    const cy = h * 0.45;
    const rays = 16;
    const maxR = Math.hypot(w, h);
    for (let i = 0; i < rays; i++) {
      if (i % 2 !== 0) continue;
      const a1 = (i / rays) * Math.PI * 2;
      const a2 = ((i + 0.5) / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * maxR, cy + Math.sin(a1) * maxR);
      ctx.lineTo(cx + Math.cos(a2) * maxR, cy + Math.sin(a2) * maxR);
      ctx.closePath();
      ctx.fill();
    }
  } else if (patternId === 'stars' || patternId === 'botanical') {
    const step = Math.max(40, 110 * scale);
    for (let y = step / 2; y < h; y += step) {
      for (let x = step / 2; x < w; x += step) {
        const s = 6 * scale;
        ctx.beginPath();
        ctx.moveTo(x, y - s);
        ctx.lineTo(x + s * 0.3, y - s * 0.3);
        ctx.lineTo(x + s, y);
        ctx.lineTo(x + s * 0.3, y + s * 0.3);
        ctx.lineTo(x, y + s);
        ctx.lineTo(x - s * 0.3, y + s * 0.3);
        ctx.lineTo(x - s, y);
        ctx.lineTo(x - s * 0.3, y - s * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  particles: ParticleConfig | undefined,
  scale: number
) {
  if (!particles || !particles.enabled || particles.preset === 'none') return;
  const instances = generateParticleInstances(particles);
  for (const p of instances) {
    const cx = (p.xPct / 100) * w;
    const cy = (p.yPct / 100) * h;
    ctx.save();
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.color;
    ctx.strokeStyle = p.color;
    ctx.translate(cx, cy);
    ctx.rotate((p.angleDeg * Math.PI) / 180);

    if (p.shape === 'streak') {
      ctx.lineWidth = Math.max(1, p.radius * 0.9 * scale);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-p.length * scale, 0);
      ctx.lineTo(p.length * scale, 0);
      ctx.stroke();
    } else if (p.shape === 'petal') {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.radius * 2.2 * scale, p.radius * 1.1 * scale, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'star' || p.shape === 'spark') {
      const s = p.radius * 2.2 * scale;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.25, -s * 0.25);
      ctx.lineTo(s, 0);
      ctx.lineTo(s * 0.25, s * 0.25);
      ctx.lineTo(0, s);
      ctx.lineTo(-s * 0.25, s * 0.25);
      ctx.lineTo(-s, 0);
      ctx.lineTo(-s * 0.25, -s * 0.25);
      ctx.closePath();
      ctx.fill();
    } else if (p.shape === 'bokeh') {
      const r = p.radius * 3.5 * scale;
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      grad.addColorStop(0, p.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.radius * 1.3 * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawDecorations(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  decorations: DecorationLayer[],
  scale: number
) {
  for (const deco of decorations) {
    ctx.save();
    ctx.globalAlpha = deco.opacity;
    ctx.strokeStyle = deco.color;
    ctx.fillStyle = deco.color;

    if (deco.kind === 'speed-lines') {
      ctx.lineWidth = Math.max(1.5, 3 * scale);
      for (let i = 0; i < 3; i++) {
        const y = h * (0.016 + i * 0.01);
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w * (0.28 + i * 0.12), y);
        ctx.stroke();
      }
      if (deco.secondaryColor) {
        ctx.strokeStyle = deco.secondaryColor;
        ctx.lineWidth = Math.max(1.5, 2.5 * scale);
        ctx.beginPath();
        ctx.moveTo(w * 0.55, h * 0.97);
        ctx.lineTo(w, h * 0.97);
        ctx.stroke();
      }
    } else if (deco.kind === 'racing-grid') {
      const sq = Math.max(6, 12 * scale);
      const cols = Math.ceil(w / sq);
      for (let c = 0; c < cols; c++) {
        if (c % 2 === 0) ctx.fillRect(c * sq, 0, sq, sq);
        if (c % 2 === 1) ctx.fillRect(c * sq, sq, sq, sq);
      }
    } else if (deco.kind === 'frieren-floral') {
      // Ornamental corner arches & botanical leaves
      ctx.lineWidth = Math.max(1.5, 2.5 * scale);
      const pad = 14 * scale;
      const len = 48 * scale;
      // Top-left & Top-right delicate corner brackets
      ctx.beginPath();
      ctx.moveTo(pad, pad + len);
      ctx.lineTo(pad, pad);
      ctx.lineTo(pad + len, pad);
      ctx.moveTo(w - pad - len, pad);
      ctx.lineTo(w - pad, pad);
      ctx.lineTo(w - pad, pad + len);
      ctx.stroke();

      // Subtle botanical leaves on corners
      ctx.fillStyle = deco.secondaryColor || deco.color;
      for (const [cx, cy] of [
        [pad + 12 * scale, pad + 12 * scale],
        [w - pad - 12 * scale, pad + 12 * scale],
      ]) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, 7 * scale, 3 * scale, Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (deco.kind === 'star-constellation') {
      const pts = [
        [0.1, 0.03],
        [0.88, 0.03],
        [0.12, 0.9],
        [0.9, 0.9],
      ];
      for (const [px, py] of pts) {
        const cx = w * px;
        const cy = h * py;
        const s = 8 * scale;
        ctx.beginPath();
        ctx.moveTo(cx, cy - s);
        ctx.lineTo(cx + s * 0.28, cy - s * 0.28);
        ctx.lineTo(cx + s, cy);
        ctx.lineTo(cx + s * 0.28, cy + s * 0.28);
        ctx.lineTo(cx, cy + s);
        ctx.lineTo(cx - s * 0.28, cy + s * 0.28);
        ctx.lineTo(cx - s, cy);
        ctx.lineTo(cx - s * 0.28, cy - s * 0.28);
        ctx.closePath();
        ctx.fill();
      }
    } else if (deco.kind === 'film-sprockets') {
      const holeW = 16 * scale;
      const holeH = 24 * scale;
      const step = 48 * scale;
      const margin = 10 * scale;
      for (let y = 24 * scale; y < h - 24 * scale; y += step) {
        drawRoundedRectPath(ctx, margin, y, holeW, holeH, 3 * scale);
        ctx.fill();
        drawRoundedRectPath(ctx, w - margin - holeW, y, holeW, holeH, 3 * scale);
        ctx.fill();
      }
    } else if (deco.kind === 'disco-spark') {
      const spots = [
        [0.12, 0.03],
        [0.88, 0.03],
        [0.08, 0.94],
        [0.92, 0.94],
      ];
      ctx.lineWidth = Math.max(1.5, 2.5 * scale);
      for (const [sx, sy] of spots) {
        const cx = w * sx;
        const cy = h * sy;
        const r = 10 * scale;
        ctx.beginPath();
        ctx.moveTo(cx - r, cy);
        ctx.lineTo(cx + r, cy);
        ctx.moveTo(cx, cy - r);
        ctx.lineTo(cx, cy + r);
        ctx.stroke();
      }
    } else if (deco.kind === 'tape-corners') {
      const tapeW = 48 * scale;
      const tapeH = 16 * scale;
      ctx.save();
      ctx.translate(w * 0.14, h * 0.04);
      ctx.rotate(-0.3);
      ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
      ctx.restore();

      ctx.save();
      ctx.translate(w * 0.86, h * 0.04);
      ctx.rotate(0.3);
      ctx.fillRect(-tapeW / 2, -tapeH / 2, tapeW, tapeH);
      ctx.restore();
    } else if (deco.kind === 'number-badge' && deco.label) {
      const badgeR = 24 * scale;
      const cx = w - 38 * scale;
      const cy = h - 42 * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, badgeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = deco.secondaryColor || '#FFFFFF';
      ctx.font = `700 ${Math.round(22 * scale)}px "Barlow Condensed", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(deco.label, cx, cy + 1 * scale);
    } else if (deco.kind === 'date-stamp' && deco.label) {
      ctx.font = `600 ${Math.round(14 * scale)}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(deco.label, w - 24 * scale, 18 * scale);
    } else if (deco.kind === 'light-leak-warm') {
      const g1 = ctx.createRadialGradient(w * 0.08, h * 0.12, 0, w * 0.08, h * 0.12, Math.max(w, h) * 0.45);
      g1.addColorStop(0, deco.color);
      g1.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, w, h);
    } else if (deco.kind === 'neon-frame-glow') {
      ctx.strokeStyle = deco.color;
      ctx.lineWidth = Math.max(4, 10 * scale);
      ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, w - ctx.lineWidth, h - ctx.lineWidth);
    }

    ctx.restore();
  }
}

export async function renderProjectToCanvas(
  project: ProjectDocument,
  photos: PhotoAsset[],
  options: RenderExportOptions = {}
): Promise<{ canvas: HTMLCanvasElement; widthPx: number; heightPx: number }> {
  const dims = computePrintPixelDimensions(project.format);
  if (!dims.valid) {
    throw new Error(dims.error || 'Invalid print format dimensions.');
  }

  const bleedInches = options.bleedInches ?? 0;
  const bleedPx = Math.round(bleedInches * project.format.dpi);

  let targetW = dims.widthPx + bleedPx * 2;
  let targetH = dims.heightPx + bleedPx * 2;

  if (options.maxPreviewDimension && Math.max(targetW, targetH) > options.maxPreviewDimension) {
    const ratio = options.maxPreviewDimension / Math.max(targetW, targetH);
    targetW = Math.round(targetW * ratio);
    targetH = Math.round(targetH * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D rendering context.');

  const trimW = targetW - Math.round((bleedPx * 2 * targetW) / (dims.widthPx + bleedPx * 2));
  const trimH = targetH - Math.round((bleedPx * 2 * targetH) / (dims.heightPx + bleedPx * 2));
  const offsetX = (targetW - trimW) / 2;
  const offsetY = (targetH - trimH) / 2;

  // Base scale relative to a 600px reference width
  const scale = Math.min(trimW, trimH) / 600;

  // 1. Background
  const transparentBg =
    options.transparentBackground || project.background.type === 'transparent';

  if (!transparentBg) {
    const bg = project.background;
    if (bg.type === 'gradient') {
      const rad = ((bg.gradientAngle - 90) * Math.PI) / 180;
      const cx = targetW / 2;
      const cy = targetH / 2;
      const len = Math.max(targetW, targetH) / 2;
      const grad = ctx.createLinearGradient(
        cx - Math.cos(rad) * len,
        cy - Math.sin(rad) * len,
        cx + Math.cos(rad) * len,
        cy + Math.sin(rad) * len
      );
      grad.addColorStop(0, bg.gradientFrom);
      grad.addColorStop(1, bg.gradientTo);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, targetW, targetH);
    } else if (bg.type === 'image' && bg.imageDataUrl) {
      ctx.fillStyle = bg.color;
      ctx.fillRect(0, 0, targetW, targetH);
      try {
        const bgImg = await loadImage(bg.imageDataUrl);
        const crop = computeCoverCropRect(bgImg.naturalWidth, bgImg.naturalHeight, targetW, targetH, 0, 0, 1);
        ctx.drawImage(bgImg, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, targetW, targetH);
      } catch {
        // Fallback to solid background color if custom bg fails
      }
    } else {
      ctx.fillStyle = bg.color;
      ctx.fillRect(0, 0, targetW, targetH);
    }

    if (bg.type === 'pattern' || bg.patternId !== 'none') {
      drawPatternOverlay(ctx, targetW, targetH, bg.patternId, bg.patternColor, scale);
    }
  }

  // Translate into trim area
  ctx.save();
  ctx.translate(offsetX, offsetY);

  // 2. Render Photo Slots
  const filterCss = buildFilterCss(project.filter, project.adjustments);

  for (let i = 0; i < project.slots.length; i++) {
    const slot = project.slots[i];
    const sx = (slot.x / 100) * trimW;
    const sy = (slot.y / 100) * trimH;
    const sw = (slot.w / 100) * trimW;
    const sh = (slot.h / 100) * trimH;
    const cx = sx + sw / 2;
    const cy = sy + sh / 2;

    const borderPx = project.frame.borderThickness * scale;
    const innerPx = project.frame.innerBorderWidth * scale;
    const radiusPx = slot.borderRadius * scale;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((slot.rotation * Math.PI) / 180);

    // Optional slot drop shadow
    if (project.frame.shadow > 0) {
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
      ctx.shadowBlur = project.frame.shadow * 1.4 * scale;
      ctx.shadowOffsetY = project.frame.shadow * 0.4 * scale;
      ctx.fillStyle = project.frame.borderColor || '#FFFFFF';
      drawRoundedRectPath(ctx, -sw / 2, -sh / 2, sw, sh, radiusPx);
      ctx.fill();
      ctx.restore();
    }

    // Outer frame card fill
    if (borderPx > 0 || project.frame.filmStyle === 'polaroid') {
      ctx.fillStyle = project.frame.borderColor || '#FFFFFF';
      drawRoundedRectPath(ctx, -sw / 2, -sh / 2, sw, sh, radiusPx);
      ctx.fill();
    }

    const polaroidBottom = project.frame.filmStyle === 'polaroid' ? Math.max(borderPx * 2.5, sh * 0.11) : borderPx;
    const innerX = -sw / 2 + borderPx;
    const innerY = -sh / 2 + borderPx;
    const innerW = Math.max(4, sw - borderPx * 2);
    const innerH = Math.max(4, sh - borderPx - polaroidBottom);

    // Clip photo area
    ctx.save();
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, Math.max(0, radiusPx - borderPx * 0.5));
    ctx.clip();

    const photo = slot.photoId ? photos.find((p) => p.id === slot.photoId) : undefined;
    if (photo) {
      try {
        const img = await loadImage(photo.dataUrl);
        ctx.save();
        ctx.filter = filterCss;

        // Rotate photo inside slot if needed
        const pCx = innerX + innerW / 2;
        const pCy = innerY + innerH / 2;
        ctx.translate(pCx, pCy);
        ctx.rotate((slot.photoRotation * Math.PI) / 180);

        const isQuarterTurn = Math.abs(slot.photoRotation % 180) === 90;
        const targetDrawW = isQuarterTurn ? innerH : innerW;
        const targetDrawH = isQuarterTurn ? innerW : innerH;

        const crop = computeCoverCropRect(
          img.naturalWidth,
          img.naturalHeight,
          targetDrawW,
          targetDrawH,
          slot.panX,
          slot.panY,
          slot.zoom
        );
        ctx.drawImage(
          img,
          crop.sx,
          crop.sy,
          crop.sw,
          crop.sh,
          -targetDrawW / 2,
          -targetDrawH / 2,
          targetDrawW,
          targetDrawH
        );
        ctx.restore();
      } catch {
        ctx.fillStyle = '#E5E1DB';
        ctx.fillRect(innerX, innerY, innerW, innerH);
      }
    } else {
      ctx.fillStyle = '#EAE6DF';
      ctx.fillRect(innerX, innerY, innerW, innerH);
    }

    // Vignette adjustment inside photo slot
    if (project.adjustments.vignette > 0) {
      const vig = project.adjustments.vignette / 100;
      const grad = ctx.createRadialGradient(
        innerX + innerW / 2,
        innerY + innerH / 2,
        Math.min(innerW, innerH) * 0.25,
        innerX + innerW / 2,
        innerY + innerH / 2,
        Math.max(innerW, innerH) * 0.72
      );
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, `rgba(0,0,0,${(vig * 0.72).toFixed(2)})`);
      ctx.fillStyle = grad;
      ctx.fillRect(innerX, innerY, innerW, innerH);
    }

    // Subtle procedural film grain overlay
    if (project.adjustments.grain > 0 || project.filter === 'grain') {
      const grainAlpha = Math.max(0.05, (project.adjustments.grain || 15) / 400);
      ctx.fillStyle = `rgba(255, 250, 240, ${grainAlpha.toFixed(3)})`;
      const dots = Math.min(800, Math.round((innerW * innerH) / 300));
      for (let g = 0; g < dots; g++) {
        const gx = innerX + ((g * 7919) % Math.max(1, Math.floor(innerW)));
        const gy = innerY + ((g * 6271) % Math.max(1, Math.floor(innerH)));
        ctx.fillRect(gx, gy, Math.max(1, scale), Math.max(1, scale));
      }
    }

    ctx.restore(); // unclip photo area

    // Inner hairline border
    if (innerPx > 0) {
      ctx.strokeStyle = project.frame.innerBorderColor;
      ctx.lineWidth = innerPx;
      drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, Math.max(0, radiusPx - borderPx * 0.5));
      ctx.stroke();
    }

    ctx.restore(); // un-rotate slot
  }

  // 3. Decorations & Particles
  drawDecorations(ctx, trimW, trimH, project.decorations, scale);
  drawParticles(ctx, trimW, trimH, project.particles, scale);

  // 4. Stickers (multi-color SVG art, custom replaced photos, and path icons)
  for (const sticker of project.stickers) {
    const def = getStickerById(sticker.stickerId);
    if (!def) continue;
    const cx = (sticker.x / 100) * trimW;
    const cy = (sticker.y / 100) * trimH;
    const pxSize = (sticker.size / 100) * Math.min(trimW, trimH);

    const previewUrl = getStickerPreviewUrl(
      def,
      options.customAssetPhotos,
      sticker.customImageDataUrl,
      options.f1Rosters
    );
    const isCustomPhoto = Boolean(
      sticker.customImageDataUrl ||
        (def.replaceableKey && options.customAssetPhotos?.[def.replaceableKey])
    );

    ctx.save();
    ctx.globalAlpha = sticker.opacity;
    ctx.translate(cx, cy);
    ctx.rotate((sticker.rotation * Math.PI) / 180);

    if (previewUrl) {
      try {
        const img = await loadImage(previewUrl);
        if (isCustomPhoto) {
          const r = pxSize * 0.14;
          drawRoundedRectPath(ctx, -pxSize / 2, -pxSize / 2, pxSize, pxSize, r);
          ctx.save();
          ctx.clip();
          const crop = computeCoverCropRect(
            img.naturalWidth || 100,
            img.naturalHeight || 100,
            pxSize,
            pxSize,
            0,
            0,
            1
          );
          ctx.drawImage(
            img,
            crop.sx,
            crop.sy,
            crop.sw,
            crop.sh,
            -pxSize / 2,
            -pxSize / 2,
            pxSize,
            pxSize
          );
          ctx.restore();
          ctx.strokeStyle = sticker.color || def.defaultColor;
          ctx.lineWidth = Math.max(2, pxSize * 0.045);
          drawRoundedRectPath(ctx, -pxSize / 2, -pxSize / 2, pxSize, pxSize, r);
          ctx.stroke();
        } else {
          const natW = img.naturalWidth || 120;
          const natH = img.naturalHeight || 120;
          const fitScale = Math.min(pxSize / natW, pxSize / natH);
          const drawW = natW * fitScale;
          const drawH = natH * fitScale;
          ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
        }
      } catch {
        // Skip unreadable sticker image
      }
    } else {
      const svgScale = pxSize / 24;
      ctx.translate(-pxSize / 2, -pxSize / 2);
      ctx.scale(svgScale, svgScale);

      for (const p of def.paths) {
        const path2d = new Path2D(p.d);
        if (p.fill && p.fill !== 'none') {
          ctx.fillStyle = p.fill === 'white' ? '#FFFFFF' : sticker.color;
          ctx.fill(path2d);
        }
        if (p.stroke && p.stroke !== 'none') {
          ctx.strokeStyle = sticker.color;
          ctx.lineWidth = p.strokeWidth || 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke(path2d);
        }
      }
    }
    ctx.restore();
  }

  // 5. Text Layers
  for (const txt of project.texts) {
    const cx = (txt.x / 100) * trimW;
    const cy = (txt.y / 100) * trimH;
    const fontPx = Math.max(10, txt.fontSize * scale * 1.15);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((txt.rotation * Math.PI) / 180);
    const weight = txt.bold ? '700' : '500';
    const style = txt.italic ? 'italic' : 'normal';
    ctx.font = `${style} ${weight} ${fontPx}px "${txt.fontFamily}", sans-serif`;
    ctx.textAlign = txt.align;
    ctx.textBaseline = 'middle';
    if ('letterSpacing' in ctx) {
      (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${(
        txt.letterSpacing * scale
      ).toFixed(1)}px`;
    }

    if (txt.shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 8 * scale;
      ctx.shadowOffsetY = 2 * scale;
    }

    if (txt.outlineWidth > 0) {
      ctx.strokeStyle = txt.outlineColor;
      ctx.lineWidth = txt.outlineWidth * scale * 2;
      ctx.lineJoin = 'round';
      ctx.strokeText(txt.text, 0, 0);
    }

    ctx.fillStyle = txt.color;
    ctx.fillText(txt.text, 0, 0);
    ctx.restore();
  }

  ctx.restore(); // exit trim area

  // 6. Optional Cut Guides (around trim box)
  if (options.includeCutGuides) {
    ctx.save();
    ctx.strokeStyle = 'rgba(32, 32, 32, 0.45)';
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.setLineDash([8 * scale, 6 * scale]);
    ctx.strokeRect(offsetX, offsetY, trimW, trimH);

    // Corner crop marks
    ctx.setLineDash([]);
    const mark = 18 * scale;
    ctx.strokeStyle = '#202020';
    ctx.beginPath();
    // TL
    ctx.moveTo(offsetX - mark, offsetY);
    ctx.lineTo(offsetX, offsetY);
    ctx.lineTo(offsetX, offsetY - mark);
    // TR
    ctx.moveTo(offsetX + trimW + mark, offsetY);
    ctx.lineTo(offsetX + trimW, offsetY);
    ctx.lineTo(offsetX + trimW, offsetY - mark);
    // BL
    ctx.moveTo(offsetX - mark, offsetY + trimH);
    ctx.lineTo(offsetX, offsetY + trimH);
    ctx.lineTo(offsetX, offsetY + trimH + mark);
    // BR
    ctx.moveTo(offsetX + trimW + mark, offsetY + trimH);
    ctx.lineTo(offsetX + trimW, offsetY + trimH);
    ctx.lineTo(offsetX + trimW, offsetY + trimH + mark);
    ctx.stroke();
    ctx.restore();
  }

  return { canvas, widthPx: targetW, heightPx: targetH };
}

export async function exportProjectFile(
  project: ProjectDocument,
  photos: PhotoAsset[],
  fileType: 'png' | 'jpeg' | 'pdf',
  fileName: string,
  options: RenderExportOptions = {}
): Promise<{ blob: Blob; filename: string; widthPx: number; heightPx: number }> {
  const { canvas, widthPx, heightPx } = await renderProjectToCanvas(project, photos, {
    ...options,
    transparentBackground: fileType === 'png' && options.transparentBackground,
  });

  const safeName = (fileName || 'snapspace-print').replace(/[^a-zA-Z0-9_-]/g, '-');

  if (fileType === 'png') {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encoding failed'))), 'image/png')
    );
    return { blob, filename: `${safeName}.png`, widthPx, heightPx };
  }

  if (fileType === 'jpeg') {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('JPEG encoding failed'))),
        'image/jpeg',
        0.95
      )
    );
    return { blob, filename: `${safeName}.jpg`, widthPx, heightPx };
  }

  // PDF export preserving exact physical inches
  const dims = computePrintPixelDimensions(project.format);
  const bleed = options.bleedInches ?? 0;
  const pdfW = dims.widthIn + bleed * 2;
  const pdfH = dims.heightIn + bleed * 2;
  const orientation = pdfW > pdfH ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'in',
    format: [pdfW, pdfH],
  });
  const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
  pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfW, pdfH);
  const blob = pdf.output('blob');
  return { blob, filename: `${safeName}.pdf`, widthPx, heightPx };
}

export async function renderPrintSheetCanvas(
  sheetSpec: PrintFormatSpec,
  items: PrintSheetItem[],
  showCutLines: boolean,
  maxPreviewDimension?: number
): Promise<HTMLCanvasElement> {
  const dims = computePrintPixelDimensions(sheetSpec);
  if (!dims.valid) throw new Error(dims.error || 'Invalid sheet size');

  let w = dims.widthPx;
  let h = dims.heightPx;
  if (maxPreviewDimension && Math.max(w, h) > maxPreviewDimension) {
    const ratio = maxPreviewDimension / Math.max(w, h);
    w = Math.round(w * ratio);
    h = Math.round(h * ratio);
  }

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context unavailable');

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);

  const pxPerInX = w / dims.widthIn;
  const pxPerInY = h / dims.heightIn;

  for (const item of items) {
    try {
      const img = await loadImage(item.imageDataUrl);
      const itemW = item.widthIn * item.scale * pxPerInX;
      const itemH = item.heightIn * item.scale * pxPerInY;
      const x = item.xIn * pxPerInX;
      const y = item.yIn * pxPerInY;

      ctx.save();
      ctx.translate(x + itemW / 2, y + itemH / 2);
      ctx.rotate((item.rotation * Math.PI) / 180);
      ctx.drawImage(img, -itemW / 2, -itemH / 2, itemW, itemH);

      if (showCutLines) {
        ctx.strokeStyle = 'rgba(32, 32, 32, 0.55)';
        ctx.lineWidth = Math.max(1, pxPerInX * 0.012);
        ctx.setLineDash([pxPerInX * 0.08, pxPerInX * 0.06]);
        ctx.strokeRect(-itemW / 2, -itemH / 2, itemW, itemH);
      }
      ctx.restore();
    } catch {
      // Skip unreadable item
    }
  }

  return canvas;
}

export async function exportPrintSheetPdf(
  sheetSpec: PrintFormatSpec,
  items: PrintSheetItem[],
  showCutLines: boolean,
  fileName: string
): Promise<{ blob: Blob; filename: string }> {
  const dims = computePrintPixelDimensions(sheetSpec);
  const canvas = await renderPrintSheetCanvas(sheetSpec, items, showCutLines);
  const orientation = dims.widthIn > dims.heightIn ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'in',
    format: [dims.widthIn, dims.heightIn],
  });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, dims.widthIn, dims.heightIn);
  const safeName = (fileName || 'snapspace-sheet').replace(/[^a-zA-Z0-9_-]/g, '-');
  return { blob: pdf.output('blob'), filename: `${safeName}.pdf` };
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
