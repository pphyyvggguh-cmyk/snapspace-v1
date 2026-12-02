import React, { useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { getStickerById, getStickerPreviewUrl } from '../data/stickers';
import {
  F1DriverProfile,
  PhotoAsset,
  ProjectDocument,
  StickerLayer,
  TextLayer,
} from '../types/snapspace';
import {
  buildCanvasBackgroundStyle,
  buildCanvasPatternStyle,
  buildFrameExtraShadow,
} from '../utils/canvasStyles';
import { generateParticleInstances } from '../utils/particles';
import { buildFilterCss, computePrintPixelDimensions } from '../utils/printMath';

export type SelectionTarget =
  | { kind: 'slot'; id: string }
  | { kind: 'text'; id: string }
  | { kind: 'sticker'; id: string }
  | null;

interface InteractiveCanvasProps {
  project: ProjectDocument;
  photos: PhotoAsset[];
  selection: SelectionTarget;
  onSelect: (target: SelectionTarget) => void;
  onUpdateSlot: (
    slotId: string,
    patch: Partial<ProjectDocument['slots'][number]>
  ) => void;
  onUpdateText: (textId: string, patch: Partial<TextLayer>) => void;
  onUpdateSticker: (stickerId: string, patch: Partial<StickerLayer>) => void;
  onRequestPhotoPicker?: (slotId: string) => void;
  compactMobile?: boolean;
  customAssetPhotos?: Record<string, string>;
  f1Rosters?: F1DriverProfile[];
}

export const InteractiveCanvas: React.FC<InteractiveCanvasProps> = ({
  project,
  photos,
  selection,
  onSelect,
  onUpdateSlot,
  onUpdateText,
  onUpdateSticker,
  onRequestPhotoPicker,
  compactMobile = false,
  customAssetPhotos,
  f1Rosters,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dragState, setDragState] = useState<{
    kind: 'slot-pan' | 'slot-move' | 'slot-resize' | 'text-move' | 'sticker-move';
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW?: number;
    origH?: number;
  } | null>(null);

  const dims = computePrintPixelDimensions(project.format);
  const aspectRatio = dims.valid ? dims.aspectRatio : 2 / 3;
  const filterCss = buildFilterCss(project.filter, project.adjustments);

  const particleInstances = useMemo(
    () => generateParticleInstances(project.particles),
    [project.particles]
  );

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragState || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const dxPx = e.clientX - dragState.startX;
    const dyPx = e.clientY - dragState.startY;
    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (dyPx / rect.height) * 100;

    if (dragState.kind === 'slot-pan') {
      const nextPanX = Math.max(-100, Math.min(100, dragState.origX + dxPct * 1.6));
      const nextPanY = Math.max(-100, Math.min(100, dragState.origY + dyPct * 1.6));
      onUpdateSlot(dragState.id, {
        panX: Math.round(nextPanX),
        panY: Math.round(nextPanY),
      });
    } else if (dragState.kind === 'slot-move') {
      onUpdateSlot(dragState.id, {
        x: Number(Math.max(0, Math.min(90, dragState.origX + dxPct)).toFixed(1)),
        y: Number(Math.max(0, Math.min(90, dragState.origY + dyPct)).toFixed(1)),
      });
    } else if (dragState.kind === 'slot-resize') {
      onUpdateSlot(dragState.id, {
        w: Number(Math.max(12, Math.min(96, (dragState.origW || 30) + dxPct)).toFixed(1)),
        h: Number(Math.max(12, Math.min(96, (dragState.origH || 30) + dyPct)).toFixed(1)),
      });
    } else if (dragState.kind === 'text-move') {
      onUpdateText(dragState.id, {
        x: Number(Math.max(5, Math.min(95, dragState.origX + dxPct)).toFixed(1)),
        y: Number(Math.max(4, Math.min(96, dragState.origY + dyPct)).toFixed(1)),
      });
    } else if (dragState.kind === 'sticker-move') {
      onUpdateSticker(dragState.id, {
        x: Number(Math.max(4, Math.min(96, dragState.origX + dxPct)).toFixed(1)),
        y: Number(Math.max(4, Math.min(96, dragState.origY + dyPct)).toFixed(1)),
      });
    }
  };

  const handlePointerUp = () => {
    setDragState(null);
  };

  const bgStyle = buildCanvasBackgroundStyle(project.background);
  const patternStyle = buildCanvasPatternStyle(project.background);
  const frameShadow = buildFrameExtraShadow(project.frame);

  return (
    <div className="w-full flex items-center justify-center py-1 sm:py-2">
      <div
        ref={containerRef}
        data-testid="editor-canvas"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClick={(e) => {
          if (e.target === e.currentTarget) onSelect(null);
        }}
        style={{
          aspectRatio: `${aspectRatio}`,
          maxHeight: compactMobile ? '44vh' : '62vh',
          width:
            aspectRatio < 0.6
              ? compactMobile
                ? 'min(100%, 190px)'
                : 'min(100%, 260px)'
              : compactMobile
                ? 'min(100%, 300px)'
                : 'min(100%, 400px)',
          ...bgStyle,
        }}
        className="relative shadow-lg border border-[#E5E1DB] overflow-hidden select-none touch-none transition-all duration-200"
      >
        {/* Pattern Overlay */}
        {patternStyle && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={patternStyle}
          />
        )}

        {/* Ambient Warm Light Leak or Neon Edge Glow Decorations */}
        {project.decorations.map((deco) => {
          if (deco.kind === 'light-leak-warm') {
            return (
              <div
                key={deco.id}
                className="absolute inset-0 pointer-events-none z-20"
                style={{
                  opacity: deco.opacity,
                  background: `radial-gradient(circle at 8% 12%, ${deco.color}44 0%, transparent 45%), radial-gradient(circle at 92% 88%, ${deco.secondaryColor || deco.color}38 0%, transparent 48%)`,
                }}
              />
            );
          }
          if (deco.kind === 'neon-frame-glow') {
            return (
              <div
                key={deco.id}
                className="absolute inset-0 pointer-events-none z-20"
                style={{
                  opacity: deco.opacity,
                  boxShadow: `inset 0 0 26px ${deco.color}55`,
                }}
              />
            );
          }
          return null;
        })}

        {/* Photo Slots */}
        {project.slots.map((slot, idx) => {
          const photo = slot.photoId
            ? photos.find((p) => p.id === slot.photoId)
            : undefined;
          const isSelected =
            selection?.kind === 'slot' && selection.id === slot.id;
          const isPolaroid = project.frame.filmStyle === 'polaroid';
          const isCarbonBezel = project.frame.filmStyle === 'carbon-bezel';
          const isStorybook = project.frame.filmStyle === 'storybook-arch';
          const borderPx = Math.max(0, project.frame.borderThickness * 0.65);

          return (
            <div
              key={slot.id}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'slot', id: slot.id });
                if (project.isCustomStudio) {
                  setDragState({
                    kind: 'slot-move',
                    id: slot.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: slot.x,
                    origY: slot.y,
                  });
                } else if (photo) {
                  setDragState({
                    kind: 'slot-pan',
                    id: slot.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: slot.panX,
                    origY: slot.panY,
                  });
                }
              }}
              style={{
                left: `${slot.x}%`,
                top: `${slot.y}%`,
                width: `${slot.w}%`,
                height: `${slot.h}%`,
                transform: `rotate(${slot.rotation}deg)`,
                borderRadius: isStorybook
                  ? `${Math.max(8, slot.borderRadius * 0.8)}px`
                  : `${slot.borderRadius * 0.8}px`,
                backgroundColor: project.frame.borderColor,
                backgroundImage: isCarbonBezel
                  ? 'linear-gradient(135deg, rgba(255,255,255,0.08) 25%, transparent 25%)'
                  : undefined,
                backgroundSize: isCarbonBezel ? '6px 6px' : undefined,
                paddingTop: `${borderPx}px`,
                paddingLeft: `${borderPx}px`,
                paddingRight: `${borderPx}px`,
                paddingBottom: isPolaroid ? `${Math.max(borderPx * 2.5, 16)}px` : `${borderPx}px`,
                boxShadow: frameShadow,
              }}
              className={`absolute transition-shadow ${
                isSelected ? 'ring-2 ring-[#202020] z-20' : 'z-10'
              }`}
            >
              <div
                className="relative w-full h-full overflow-hidden bg-[#EAE6DF]"
                style={{
                  borderRadius: `${Math.max(0, slot.borderRadius * 0.8 - 1)}px`,
                  border:
                    project.frame.innerBorderWidth > 0
                      ? `${Math.max(1, project.frame.innerBorderWidth * 0.6)}px solid ${project.frame.innerBorderColor}`
                      : undefined,
                }}
              >
                {photo ? (
                  <img
                    src={photo.dataUrl}
                    alt={`Photo slot ${idx + 1}`}
                    draggable={false}
                    style={{
                      filter: filterCss,
                      objectPosition: `${50 - slot.panX * 0.5}% ${50 - slot.panY * 0.5}%`,
                      transform: `scale(${slot.zoom}) rotate(${slot.photoRotation}deg)`,
                    }}
                    className="w-full h-full object-cover pointer-events-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect({ kind: 'slot', id: slot.id });
                      onRequestPhotoPicker?.(slot.id);
                    }}
                    className="w-full h-full flex flex-col items-center justify-center text-[11px] font-medium text-[#737373] hover:bg-[#E5E1DB]/50"
                  >
                    <span>+ Photo {idx + 1}</span>
                  </button>
                )}

                {project.adjustments.vignette > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: `radial-gradient(circle, transparent 42%, rgba(0,0,0,${(
                        (project.adjustments.vignette / 100) *
                        0.7
                      ).toFixed(2)}) 100%)`,
                    }}
                  />
                )}
              </div>

              {/* Custom Studio Resize Handle */}
              {project.isCustomStudio && isSelected && (
                <div
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDragState({
                      kind: 'slot-resize',
                      id: slot.id,
                      startX: e.clientX,
                      startY: e.clientY,
                      origX: slot.x,
                      origY: slot.y,
                      origW: slot.w,
                      origH: slot.h,
                    });
                  }}
                  aria-label="Resize photo slot"
                  className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full bg-[#202020] border-2 border-white shadow cursor-nwse-resize flex items-center justify-center text-[9px] text-white font-bold"
                >
                  ↘
                </div>
              )}
            </div>
          );
        })}

        {/* Particles Layer (True 1:1 Aspect Elements, Margin-Safe) */}
        {particleInstances.length > 0 && (
          <div
            aria-hidden="true"
            data-testid="canvas-particles-layer"
            className="absolute inset-0 pointer-events-none z-20 overflow-hidden"
          >
            {particleInstances.map((pt) => {
              const pxSize = Math.max(3, pt.radius * 3.2);
              return (
                <div
                  key={pt.id}
                  style={{
                    left: `${pt.xPct}%`,
                    top: `${pt.yPct}%`,
                    opacity: pt.alpha,
                    animationDelay: `${pt.driftDelaySec}s`,
                  }}
                  className="absolute snap-particle-animated"
                >
                  {pt.shape === 'streak' ? (
                    <div
                      style={{
                        width: `${Math.max(10, pt.length * 1.4)}px`,
                        height: `${Math.max(1.5, pt.radius * 0.9)}px`,
                        backgroundColor: pt.color,
                        transform: `rotate(${pt.angleDeg}deg)`,
                        borderRadius: '999px',
                      }}
                    />
                  ) : pt.shape === 'petal' ? (
                    <div
                      style={{
                        width: `${pxSize * 1.3}px`,
                        height: `${pxSize * 0.72}px`,
                        backgroundColor: pt.color,
                        transform: `rotate(${pt.angleDeg}deg)`,
                        borderRadius: '999px',
                      }}
                    />
                  ) : pt.shape === 'bokeh' ? (
                    <div
                      style={{
                        width: `${pxSize * 2.2}px`,
                        height: `${pxSize * 2.2}px`,
                        background: `radial-gradient(circle, ${pt.color} 0%, transparent 72%)`,
                        borderRadius: '999px',
                      }}
                    />
                  ) : pt.shape === 'star' || pt.shape === 'spark' ? (
                    <svg
                      width={pxSize * 1.5}
                      height={pxSize * 1.5}
                      viewBox="0 0 16 16"
                      className="overflow-visible"
                    >
                      <path
                        d="M8 0 L9.8 6.2 L16 8 L9.8 9.8 L8 16 L6.2 9.8 L0 8 L6.2 6.2 Z"
                        fill={pt.color}
                      />
                    </svg>
                  ) : (
                    <div
                      style={{
                        width: `${Math.max(2.5, pt.radius * 1.8)}px`,
                        height: `${Math.max(2.5, pt.radius * 1.8)}px`,
                        backgroundColor: pt.color,
                        borderRadius: '999px',
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Decorations Overlay (margin-safe) */}
        <svg
          viewBox="0 0 100 150"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none z-20"
        >
          {project.decorations.map((deco) => {
            if (deco.kind === 'speed-lines') {
              return (
                <g key={deco.id} opacity={deco.opacity}>
                  {[2.2, 3.6, 5.0].map((y, idx) => (
                    <line
                      key={y}
                      x1="0"
                      y1={y}
                      x2={28 + idx * 12}
                      y2={y}
                      stroke={deco.color}
                      strokeWidth="0.9"
                    />
                  ))}
                  <line
                    x1="55"
                    y1="146"
                    x2="100"
                    y2="146"
                    stroke={deco.secondaryColor || deco.color}
                    strokeWidth="0.9"
                  />
                </g>
              );
            }
            if (deco.kind === 'racing-grid') {
              return (
                <g key={deco.id} opacity={deco.opacity} fill={deco.color}>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <rect
                      key={i}
                      x={i * 6.25}
                      y={i % 2 === 0 ? 0 : 2.5}
                      width="6.25"
                      height="2.5"
                    />
                  ))}
                </g>
              );
            }
            if (deco.kind === 'frieren-floral') {
              return (
                <g
                  key={deco.id}
                  opacity={deco.opacity}
                  stroke={deco.color}
                  strokeWidth="0.7"
                  fill="none"
                >
                  <path d="M 3 11 L 3 3 L 14 3" />
                  <path d="M 86 3 L 97 3 L 97 11" />
                  <circle
                    cx="6.5"
                    cy="5.5"
                    r="1.3"
                    fill={deco.secondaryColor || deco.color}
                    stroke="none"
                  />
                  <circle
                    cx="93.5"
                    cy="5.5"
                    r="1.3"
                    fill={deco.secondaryColor || deco.color}
                    stroke="none"
                  />
                </g>
              );
            }
            if (deco.kind === 'star-constellation') {
              return (
                <g key={deco.id} opacity={deco.opacity} fill={deco.color}>
                  {[
                    [10, 4.5],
                    [90, 4.5],
                    [11, 138],
                    [89, 138],
                  ].map(([cx, cy], idx) => (
                    <path
                      key={idx}
                      d={`M ${cx} ${cy - 2} L ${cx + 0.6} ${cy - 0.6} L ${cx + 2} ${cy} L ${cx + 0.6} ${cy + 0.6} L ${cx} ${cy + 2} L ${cx - 0.6} ${cy + 0.6} L ${cx - 2} ${cy} L ${cx - 0.6} ${cy - 0.6} Z`}
                    />
                  ))}
                </g>
              );
            }
            if (deco.kind === 'disco-spark') {
              return (
                <g
                  key={deco.id}
                  opacity={deco.opacity}
                  stroke={deco.color}
                  strokeWidth="0.6"
                >
                  {[
                    [11, 4],
                    [89, 4],
                    [8, 141],
                    [92, 141],
                  ].map(([cx, cy], idx) => (
                    <g key={idx}>
                      <line x1={cx - 2} y1={cy} x2={cx + 2} y2={cy} />
                      <line x1={cx} y1={cy - 2} x2={cx} y2={cy + 2} />
                    </g>
                  ))}
                </g>
              );
            }
            if (deco.kind === 'film-sprockets') {
              return (
                <g key={deco.id} opacity={deco.opacity} fill={deco.color}>
                  {Array.from({ length: 14 }).map((_, i) => (
                    <React.Fragment key={i}>
                      <rect x="2" y={6 + i * 10} width="3" height="5" rx="0.8" />
                      <rect x="95" y={6 + i * 10} width="3" height="5" rx="0.8" />
                    </React.Fragment>
                  ))}
                </g>
              );
            }
            if (deco.kind === 'tape-corners') {
              return (
                <g key={deco.id} opacity={deco.opacity} fill={deco.color}>
                  <rect
                    x="8"
                    y="2.5"
                    width="14"
                    height="3.2"
                    transform="rotate(-14 15 4)"
                  />
                  <rect
                    x="78"
                    y="2.5"
                    width="14"
                    height="3.2"
                    transform="rotate(14 85 4)"
                  />
                </g>
              );
            }
            return null;
          })}
        </svg>

        {/* True-aspect Circular Number Badges & Quartz Date Stamps */}
        {project.decorations
          .filter((d) => d.kind === 'number-badge' && d.label)
          .map((deco) => (
            <div
              key={deco.id}
              style={{
                backgroundColor: deco.color,
                color: deco.secondaryColor || '#FFFFFF',
                opacity: deco.opacity,
              }}
              className="absolute bottom-3 right-3 w-7 h-7 rounded-full flex items-center justify-center font-racing font-bold text-xs tracking-tight pointer-events-none z-20 shadow-sm"
            >
              {deco.label}
            </div>
          ))}

        {project.decorations
          .filter((d) => d.kind === 'date-stamp' && d.label)
          .map((deco) => (
            <div
              key={deco.id}
              style={{ color: deco.color, opacity: deco.opacity }}
              className="absolute top-2.5 right-3 font-stamp text-[10px] font-semibold tracking-wider pointer-events-none z-20"
            >
              {deco.label}
            </div>
          ))}

        {/* Stickers */}
        {project.stickers.map((stk) => {
          const def = getStickerById(stk.stickerId);
          if (!def) return null;
          const isSelected =
            selection?.kind === 'sticker' && selection.id === stk.id;
          const previewUrl = getStickerPreviewUrl(
            def,
            customAssetPhotos,
            stk.customImageDataUrl,
            f1Rosters
          );
          const isCustomPhoto = Boolean(
            stk.customImageDataUrl || (def.replaceableKey && customAssetPhotos?.[def.replaceableKey])
          );
          return (
            <div
              key={stk.id}
              data-testid={`canvas-sticker-${stk.id}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'sticker', id: stk.id });
                if (stk.locked) return;
                setDragState({
                  kind: 'sticker-move',
                  id: stk.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: stk.x,
                  origY: stk.y,
                });
              }}
              style={{
                left: `${stk.x}%`,
                top: `${stk.y}%`,
                width: `${stk.size}%`,
                aspectRatio: '1',
                transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
                opacity: stk.opacity,
              }}
              className={`absolute z-30 ${
                stk.locked ? 'cursor-default' : 'cursor-move'
              } ${isSelected ? 'ring-2 ring-[#202020] rounded-md' : ''}`}
            >
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={stk.label || def.name}
                  draggable={false}
                  style={
                    isCustomPhoto
                      ? { borderColor: stk.color || def.defaultColor }
                      : undefined
                  }
                  className={`w-full h-full pointer-events-none select-none ${
                    isCustomPhoto
                      ? 'object-cover rounded-lg border-2 shadow-sm'
                      : 'object-contain'
                  }`}
                />
              ) : (
                <svg viewBox={def.viewBox} className="w-full h-full overflow-visible">
                  {def.paths.map((p, idx) => (
                    <path
                      key={idx}
                      d={p.d}
                      fill={
                        p.fill === 'white'
                          ? '#FFFFFF'
                          : p.fill === 'current'
                            ? stk.color
                            : 'none'
                      }
                      stroke={p.stroke === 'current' ? stk.color : 'none'}
                      strokeWidth={p.strokeWidth || 2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  ))}
                </svg>
              )}
              {isSelected && stk.locked && (
                <div
                  title="Locked sticker"
                  className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-[#202020] text-white flex items-center justify-center shadow"
                >
                  <Lock className="w-2.5 h-2.5" />
                </div>
              )}
            </div>
          );
        })}

        {/* Text Layers */}
        {project.texts.map((txt) => {
          const isSelected =
            selection?.kind === 'text' && selection.id === txt.id;
          return (
            <div
              key={txt.id}
              onPointerDown={(e) => {
                e.stopPropagation();
                onSelect({ kind: 'text', id: txt.id });
                setDragState({
                  kind: 'text-move',
                  id: txt.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: txt.x,
                  origY: txt.y,
                });
              }}
              style={{
                left: `${txt.x}%`,
                top: `${txt.y}%`,
                transform: `translate(-50%, -50%) rotate(${txt.rotation}deg)`,
                fontFamily: `"${txt.fontFamily}", sans-serif`,
                fontSize: `${Math.max(9, txt.fontSize * (compactMobile ? 0.56 : 0.68))}px`,
                color: txt.color,
                textAlign: txt.align,
                letterSpacing: `${txt.letterSpacing * 0.65}px`,
                fontWeight: txt.bold ? 700 : 500,
                fontStyle: txt.italic ? 'italic' : 'normal',
                textShadow: txt.shadow ? '0 1px 4px rgba(0,0,0,0.45)' : undefined,
                WebkitTextStroke:
                  txt.outlineWidth > 0
                    ? `${txt.outlineWidth * 0.5}px ${txt.outlineColor}`
                    : undefined,
              }}
              className={`absolute cursor-move whitespace-nowrap px-1.5 py-0.5 z-30 ${
                isSelected ? 'ring-2 ring-[#202020] rounded bg-white/10' : ''
              }`}
            >
              {txt.text}
            </div>
          );
        })}
      </div>
    </div>
  );
};
