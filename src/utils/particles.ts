import { ParticleConfig, ParticlePresetId } from '../types/snapspace';

export interface ParticleInstance {
  id: string;
  xPct: number; // 0..100
  yPct: number; // 0..100
  radius: number; // relative units
  angleDeg: number;
  length: number; // for streaks/trails
  alpha: number;
  color: string;
  shape: 'dot' | 'spark' | 'streak' | 'petal' | 'star' | 'bokeh' | 'dust';
  driftDelaySec: number;
}

export const PARTICLE_PRESETS: {
  id: ParticlePresetId;
  label: string;
  primaryColor: string;
  secondaryColor: string;
}[] = [
  { id: 'none', label: 'None', primaryColor: '#C4A574', secondaryColor: '#FFFFFF' },
  { id: 'ferrari-sparks', label: 'Ferrari Racing Sparks', primaryColor: '#FF2A2A', secondaryColor: '#FFD166' },
  { id: 'mclaren-trails', label: 'McLaren Papaya Trails', primaryColor: '#FF8000', secondaryColor: '#0090D0' },
  { id: 'mercedes-aero', label: 'Mercedes Silver & Teal', primaryColor: '#00D2BE', secondaryColor: '#E2E5E9' },
  { id: 'frieren-petals', label: 'Frieren Petals & Stars', primaryColor: '#F7D6E0', secondaryColor: '#C4A574' },
  { id: 'lany-dream', label: 'LANY Pastel Lights', primaryColor: '#FF6EA8', secondaryColor: '#8BC6FC' },
  { id: 'bruno-disco', label: 'Bruno 24K Glitter', primaryColor: '#F5C451', secondaryColor: '#FFFFFF' },
  { id: 'bieber-lavender', label: 'Bieber Lavender Sparkle', primaryColor: '#B79CED', secondaryColor: '#F4A9C8' },
  { id: 'film-dust', label: 'Analog Film Dust', primaryColor: '#F4EDE1', secondaryColor: '#D99B4E' },
  { id: 'light-leak', label: 'Warm Light Leaks', primaryColor: '#FF9A5C', secondaryColor: '#FFE1A8' },
];

export function getDefaultParticleConfig(preset: ParticlePresetId = 'none'): ParticleConfig {
  const found = PARTICLE_PRESETS.find((p) => p.id === preset) || PARTICLE_PRESETS[0];
  return {
    enabled: preset !== 'none',
    preset,
    intensity: 0.75,
    opacity: 0.85,
    size: 1,
    density: 28,
    primaryColor: found.primaryColor,
    secondaryColor: found.secondaryColor,
  };
}

/**
 * Deterministic PRNG so live preview and 300 DPI export match identically.
 */
function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function generateParticleInstances(config: ParticleConfig): ParticleInstance[] {
  if (!config.enabled || config.preset === 'none') return [];

  const count = Math.max(6, Math.min(72, Math.round(config.density * config.intensity)));
  const items: ParticleInstance[] = [];

  for (let i = 0; i < count; i++) {
    const r1 = seededRand(i * 3 + 1);
    const r2 = seededRand(i * 3 + 2);
    const r3 = seededRand(i * 3 + 3);
    const r4 = seededRand(i * 3 + 4);

    // Bias particles subtly toward perimeter & corners so faces stay clean
    let xPct = r1 * 100;
    let yPct = r2 * 100;
    if (xPct > 25 && xPct < 75 && yPct > 20 && yPct < 80 && i % 3 !== 0) {
      xPct = r1 < 0.5 ? r1 * 24 : 76 + (1 - r1) * 24;
    }

    const useSecondary = i % 3 === 0;
    const color = useSecondary ? config.secondaryColor : config.primaryColor;
    const baseAlpha = Math.max(0.15, Math.min(1, (0.4 + r3 * 0.6) * config.opacity));
    const sizeScale = Math.max(0.4, Math.min(2.2, config.size));

    let shape: ParticleInstance['shape'] = 'dot';
    let angleDeg = -35 + r4 * 20;
    let length = 8 * sizeScale;
    let radius = (1.6 + r3 * 2.4) * sizeScale;

    switch (config.preset) {
      case 'ferrari-sparks':
        shape = i % 4 === 0 ? 'streak' : i % 2 === 0 ? 'spark' : 'dot';
        angleDeg = -28;
        length = (10 + r4 * 14) * sizeScale;
        break;
      case 'mclaren-trails':
        shape = i % 3 === 0 ? 'streak' : 'spark';
        angleDeg = -35;
        length = (12 + r4 * 16) * sizeScale;
        break;
      case 'mercedes-aero':
        shape = i % 3 === 0 ? 'streak' : i % 2 === 0 ? 'star' : 'dot';
        angleDeg = 0;
        length = (14 + r4 * 14) * sizeScale;
        break;
      case 'frieren-petals':
        shape = i % 3 === 0 ? 'petal' : i % 2 === 0 ? 'star' : 'bokeh';
        angleDeg = -25 + r4 * 50;
        radius = (2.2 + r3 * 2.6) * sizeScale;
        break;
      case 'lany-dream':
        shape = i % 3 === 0 ? 'bokeh' : i % 2 === 0 ? 'star' : 'dot';
        radius = (2.4 + r3 * 3.8) * sizeScale;
        break;
      case 'bruno-disco':
        shape = i % 2 === 0 ? 'star' : 'bokeh';
        radius = (1.8 + r3 * 2.8) * sizeScale;
        break;
      case 'bieber-lavender':
        shape = i % 2 === 0 ? 'star' : 'dot';
        radius = (1.8 + r3 * 2.5) * sizeScale;
        break;
      case 'film-dust':
        shape = i % 4 === 0 ? 'streak' : 'dust';
        angleDeg = r4 * 180;
        length = (5 + r4 * 8) * sizeScale;
        radius = (1.0 + r3 * 1.4) * sizeScale;
        break;
      case 'light-leak':
        shape = 'bokeh';
        radius = (5 + r3 * 9) * sizeScale;
        break;
    }

    items.push({
      id: `pt-${i}`,
      xPct: Number(xPct.toFixed(2)),
      yPct: Number(yPct.toFixed(2)),
      radius: Number(radius.toFixed(2)),
      angleDeg: Number(angleDeg.toFixed(1)),
      length: Number(length.toFixed(1)),
      alpha: Number(baseAlpha.toFixed(2)),
      color,
      shape,
      driftDelaySec: Number(((i % 7) * 0.4).toFixed(1)),
    });
  }

  return items;
}
