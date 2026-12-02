import React from 'react';
import { BackgroundConfig, FrameConfig } from '../types/snapspace';

export function buildCanvasBackgroundStyle(bg: BackgroundConfig): React.CSSProperties {
  if (bg.type === 'transparent') {
    return {
      backgroundImage:
        'linear-gradient(45deg, #e5e5e5 25%, transparent 25%), linear-gradient(-45deg, #e5e5e5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e5e5 75%), linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)',
      backgroundSize: '16px 16px',
      backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px',
    };
  }
  if (bg.type === 'gradient') {
    return {
      backgroundColor: bg.color,
      backgroundImage: `linear-gradient(${bg.gradientAngle}deg, ${bg.gradientFrom}, ${bg.gradientTo})`,
    };
  }
  if (bg.type === 'image' && bg.imageDataUrl) {
    return {
      backgroundColor: bg.color,
      backgroundImage: `url(${bg.imageDataUrl})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };
  }
  return { backgroundColor: bg.color };
}

export function buildCanvasPatternStyle(
  bg: BackgroundConfig,
  compact = false
): React.CSSProperties | null {
  const { patternId, patternColor } = bg;
  if (!patternId || patternId === 'none') return null;

  const scale = compact ? 0.6 : 1;

  switch (patternId) {
    case 'carbon-fiber':
      return {
        backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.04) 25%, transparent 25%, transparent 75%, ${patternColor} 75%), linear-gradient(45deg, ${patternColor} 25%, transparent 25%, transparent 75%, rgba(255,255,255,0.04) 75%)`,
        backgroundSize: `${Math.round(12 * scale)}px ${Math.round(12 * scale)}px`,
        backgroundPosition: `0 0, ${Math.round(6 * scale)}px ${Math.round(6 * scale)}px`,
      };
    case 'grid':
      return {
        backgroundImage: `linear-gradient(to right, ${patternColor} 1px, transparent 1px), linear-gradient(to bottom, ${patternColor} 1px, transparent 1px)`,
        backgroundSize: `${Math.round(20 * scale)}px ${Math.round(20 * scale)}px`,
      };
    case 'dots':
      return {
        backgroundImage: `radial-gradient(${patternColor} 1.5px, transparent 1.5px)`,
        backgroundSize: `${Math.round(18 * scale)}px ${Math.round(18 * scale)}px`,
      };
    case 'paper-grain':
      return {
        backgroundImage: `radial-gradient(${patternColor} 1px, transparent 1px)`,
        backgroundSize: `${Math.round(10 * scale)}px ${Math.round(10 * scale)}px`,
      };
    case 'checker': {
      const sz = Math.round(24 * scale);
      const half = Math.round(sz / 2);
      return {
        backgroundImage: `linear-gradient(45deg, ${patternColor} 25%, transparent 25%), linear-gradient(-45deg, ${patternColor} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${patternColor} 75%), linear-gradient(-45deg, transparent 75%, ${patternColor} 75%)`,
        backgroundSize: `${sz}px ${sz}px`,
        backgroundPosition: `0 0, 0 ${half}px, ${half}px -${half}px, -${half}px 0`,
      };
    }
    case 'stripes':
      return {
        backgroundImage: `repeating-linear-gradient(-45deg, ${patternColor}, ${patternColor} ${Math.round(6 * scale)}px, transparent ${Math.round(6 * scale)}px, transparent ${Math.round(22 * scale)}px)`,
      };
    case 'sunburst':
      return {
        backgroundImage: `repeating-conic-gradient(from 0deg at 50% 45%, ${patternColor} 0deg 11.25deg, transparent 11.25deg 22.5deg)`,
      };
    case 'stars':
    case 'botanical':
      return {
        backgroundImage: `radial-gradient(${patternColor} 1.8px, transparent 1.8px), radial-gradient(${patternColor} 1.2px, transparent 1.2px)`,
        backgroundSize: `${Math.round(32 * scale)}px ${Math.round(32 * scale)}px`,
        backgroundPosition: `0 0, ${Math.round(16 * scale)}px ${Math.round(16 * scale)}px`,
      };
    case 'film-holes':
      return {
        backgroundImage: `linear-gradient(to bottom, ${patternColor} 2px, transparent 2px)`,
        backgroundSize: `100% ${Math.round(24 * scale)}px`,
        opacity: 0.08,
      };
    default:
      return null;
  }
}

export function buildFrameExtraShadow(frame: FrameConfig): string | undefined {
  const shadows: string[] = [];
  if (frame.shadow > 0) {
    shadows.push(`0 ${frame.shadow * 0.35}px ${frame.shadow}px rgba(0,0,0,0.22)`);
  }
  if (frame.filmStyle === 'neon-glow') {
    shadows.push(`0 0 12px ${frame.innerBorderColor || '#FF6EA8'}66`);
  } else if (frame.filmStyle === 'disco-gold') {
    shadows.push(`0 0 10px rgba(212, 175, 55, 0.35)`);
  }
  return shadows.length > 0 ? shadows.join(', ') : undefined;
}
