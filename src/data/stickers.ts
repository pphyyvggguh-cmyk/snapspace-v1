import {
  F1DriverProfile,
  StickerCategory,
} from '../types/snapspace';
import {
  FrierenCharId,
  FrierenExpression,
  FrierenStyle,
  buildArtistCardSvg,
  buildCircuitMapSvg,
  buildDriverBadgeSvg,
  buildF1CarSvg,
  buildF1HelmetSvg,
  buildFrierenCharacterSvg,
  buildFrierenEquipmentSvg,
  buildFrierenGroupSvg,
  buildMusicObjectSvg,
  buildPodiumTrophySvg,
  buildRacingNumberSvg,
  buildTeamEmblemSvg,
  svgToDataUrl,
} from './fanArtSvg';
import { DEFAULT_F1_ROSTERS } from './fanCollections';

export interface StickerDef {
  id: string;
  name: string;
  category: Exclude<StickerCategory, 'Theme Stickers'>;
  themes: string[];
  viewBox: string;
  paths: {
    d: string;
    fill?: 'current' | 'none' | 'white';
    stroke?: 'current' | 'none';
    strokeWidth?: number;
  }[];
  defaultColor: string;
  svgMarkup?: string;
  replaceableKey?: string;
  driverProfileId?: string;
  isPlaceholder?: boolean;
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  'Theme Stickers',
  'People / Drivers / Artists',
  'Characters',
  'Vehicles',
  'Logos',
  'Objects',
  'Racing',
  'Fantasy',
  'Music',
  'Hearts',
  'Flowers',
  'Stars',
  'Particles',
  'Doodles',
  'Shapes',
  'Typography',
  'Retro',
];

function buildDynamicF1DriverDef(
  driver: F1DriverProfile,
  themes: string[],
  teamColor: string,
  accentColor: string
): StickerDef {
  return {
    id: driver.replaceableKey,
    name: `${driver.name.split(' ').slice(-1)[0]} #${driver.number}`,
    category: 'People / Drivers / Artists',
    themes,
    viewBox: '0 0 120 140',
    defaultColor: teamColor,
    replaceableKey: driver.replaceableKey,
    driverProfileId: driver.id,
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildDriverBadgeSvg(
      driver.name,
      driver.number,
      teamColor,
      accentColor,
      driver.suitColor,
      driver.nationality
    ),
  };
}

function buildFrierenCharStickerDef(
  charId: FrierenCharId,
  name: string,
  style: FrierenStyle,
  expression: FrierenExpression,
  accentColor: string
): StickerDef {
  const styleTag = style === 'chibi' ? 'Chibi' : expression === 'standing' ? 'Standing' : expression.charAt(0).toUpperCase() + expression.slice(1);
  return {
    id: style === 'chibi' ? `char-${charId}-chibi` : `char-${charId}-${expression}`,
    name: `${name} (${styleTag})`,
    category: 'Characters',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 126',
    defaultColor: accentColor,
    paths: [],
    svgMarkup: buildFrierenCharacterSvg(charId, style, expression),
  };
}

const frierenCharacterStickers: StickerDef[] = [
  // Frieren
  buildFrierenCharStickerDef('frieren', 'Frieren', 'illustration', 'standing', '#6C8B74'),
  buildFrierenCharStickerDef('frieren', 'Frieren', 'illustration', 'happy', '#6C8B74'),
  buildFrierenCharStickerDef('frieren', 'Frieren', 'illustration', 'surprised', '#6C8B74'),
  buildFrierenCharStickerDef('frieren', 'Frieren', 'illustration', 'action', '#6C8B74'),
  buildFrierenCharStickerDef('frieren', 'Frieren', 'chibi', 'standing', '#6C8B74'),
  // Fern
  buildFrierenCharStickerDef('fern', 'Fern', 'illustration', 'standing', '#7C5CBF'),
  buildFrierenCharStickerDef('fern', 'Fern', 'illustration', 'happy', '#7C5CBF'),
  buildFrierenCharStickerDef('fern', 'Fern', 'illustration', 'surprised', '#7C5CBF'),
  buildFrierenCharStickerDef('fern', 'Fern', 'illustration', 'action', '#7C5CBF'),
  buildFrierenCharStickerDef('fern', 'Fern', 'chibi', 'standing', '#7C5CBF'),
  // Stark
  buildFrierenCharStickerDef('stark', 'Stark', 'illustration', 'standing', '#B91C1C'),
  buildFrierenCharStickerDef('stark', 'Stark', 'illustration', 'happy', '#B91C1C'),
  buildFrierenCharStickerDef('stark', 'Stark', 'illustration', 'surprised', '#B91C1C'),
  buildFrierenCharStickerDef('stark', 'Stark', 'illustration', 'action', '#B91C1C'),
  buildFrierenCharStickerDef('stark', 'Stark', 'chibi', 'standing', '#B91C1C'),
  // Himmel
  buildFrierenCharStickerDef('himmel', 'Himmel', 'illustration', 'standing', '#3B82F6'),
  buildFrierenCharStickerDef('himmel', 'Himmel', 'illustration', 'happy', '#3B82F6'),
  buildFrierenCharStickerDef('himmel', 'Himmel', 'illustration', 'action', '#3B82F6'),
  buildFrierenCharStickerDef('himmel', 'Himmel', 'chibi', 'standing', '#3B82F6'),
  // Heiter
  buildFrierenCharStickerDef('heiter', 'Heiter', 'illustration', 'standing', '#517358'),
  buildFrierenCharStickerDef('heiter', 'Heiter', 'illustration', 'happy', '#517358'),
  buildFrierenCharStickerDef('heiter', 'Heiter', 'chibi', 'standing', '#517358'),
  // Eisen
  buildFrierenCharStickerDef('eisen', 'Eisen', 'illustration', 'standing', '#92400E'),
  buildFrierenCharStickerDef('eisen', 'Eisen', 'illustration', 'happy', '#92400E'),
  buildFrierenCharStickerDef('eisen', 'Eisen', 'chibi', 'standing', '#92400E'),
];

export const STICKERS: StickerDef[] = [
  // =========================================================================
  // FORMULA 1 AUTHENTIC FAN ASSETS (Vehicles, Drivers, Helmets, Logos, Numbers)
  // =========================================================================
  {
    id: 'car-ferrari',
    name: 'SF Race Car',
    category: 'Vehicles',
    themes: ['f1-ferrari'],
    viewBox: '0 0 180 80',
    defaultColor: '#DC0000',
    replaceableKey: 'car-ferrari',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildF1CarSvg('#DC0000', '#18181C', '#FACC15', '16'),
  },
  {
    id: 'car-mclaren',
    name: 'Papaya F1 Car',
    category: 'Vehicles',
    themes: ['f1-mclaren'],
    viewBox: '0 0 180 80',
    defaultColor: '#FF8000',
    replaceableKey: 'car-mclaren',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildF1CarSvg('#FF8000', '#18181C', '#38BDF8', '4'),
  },
  {
    id: 'car-mercedes',
    name: 'Silver Arrow Car',
    category: 'Vehicles',
    themes: ['f1-mercedes'],
    viewBox: '0 0 180 80',
    defaultColor: '#00D2BE',
    replaceableKey: 'car-mercedes',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildF1CarSvg('#1E242B', '#CBD5E1', '#00D2BE', '63'),
  },

  // Drivers (Editable Roster Badges + Custom Photo Swap)
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[0], ['f1-ferrari'], '#DC0000', '#FACC15'),
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[1], ['f1-ferrari'], '#DC0000', '#FACC15'),
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[2], ['f1-mclaren'], '#FF8000', '#FFFFFF'),
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[3], ['f1-mclaren'], '#FF8000', '#38BDF8'),
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[4], ['f1-mercedes'], '#00D2BE', '#FFFFFF'),
  buildDynamicF1DriverDef(DEFAULT_F1_ROSTERS[5], ['f1-mercedes'], '#00D2BE', '#E5E7EB'),

  // Racing Helmets
  {
    id: 'helmet-ferrari-16',
    name: 'Helmet #16',
    category: 'Objects',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 120',
    defaultColor: '#DC0000',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#DC0000', '#FFFFFF', '16'),
  },
  {
    id: 'helmet-ferrari-44',
    name: 'Helmet #44',
    category: 'Objects',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 120',
    defaultColor: '#EAB308',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#EAB308', '#7E22CE', '44'),
  },
  {
    id: 'helmet-mclaren-4',
    name: 'Helmet #4',
    category: 'Objects',
    themes: ['f1-mclaren'],
    viewBox: '0 0 120 120',
    defaultColor: '#D9F99D',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#D9F99D', '#18181B', '4'),
  },
  {
    id: 'helmet-mclaren-81',
    name: 'Helmet #81',
    category: 'Objects',
    themes: ['f1-mclaren'],
    viewBox: '0 0 120 120',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#FF8000', '#0284C7', '81'),
  },
  {
    id: 'helmet-mercedes-63',
    name: 'Helmet #63',
    category: 'Objects',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#00D2BE', '#1E3A8A', '63'),
  },
  {
    id: 'helmet-mercedes-12',
    name: 'Helmet #12',
    category: 'Objects',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#111827',
    paths: [],
    svgMarkup: buildF1HelmetSvg('#1E293B', '#00D2BE', '12'),
  },

  // Team Emblems & Logos
  {
    id: 'emblem-ferrari',
    name: 'Ferrari Shield',
    category: 'Logos',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 130',
    defaultColor: '#FACC15',
    paths: [],
    svgMarkup: buildTeamEmblemSvg('ferrari'),
  },
  {
    id: 'emblem-mclaren',
    name: 'Papaya Badge',
    category: 'Logos',
    themes: ['f1-mclaren'],
    viewBox: '0 0 140 100',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildTeamEmblemSvg('mclaren'),
  },
  {
    id: 'emblem-mercedes',
    name: 'Silver Star',
    category: 'Logos',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildTeamEmblemSvg('mercedes'),
  },

  // Driver Numbers
  {
    id: 'num-16',
    name: 'Number 16',
    category: 'Typography',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 120',
    defaultColor: '#DC0000',
    paths: [],
    svgMarkup: buildRacingNumberSvg('16', '#FFFFFF', '#DC0000', '#141418'),
  },
  {
    id: 'num-44',
    name: 'Number 44',
    category: 'Typography',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 120',
    defaultColor: '#EAB308',
    paths: [],
    svgMarkup: buildRacingNumberSvg('44', '#FACC15', '#DC0000', '#141418'),
  },
  {
    id: 'num-4',
    name: 'Number 4',
    category: 'Typography',
    themes: ['f1-mclaren'],
    viewBox: '0 0 120 120',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildRacingNumberSvg('4', '#D9F99D', '#FF8000', '#16161A'),
  },
  {
    id: 'num-81',
    name: 'Number 81',
    category: 'Typography',
    themes: ['f1-mclaren'],
    viewBox: '0 0 120 120',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildRacingNumberSvg('81', '#FFFFFF', '#FF8000', '#16161A'),
  },
  {
    id: 'num-63',
    name: 'Number 63',
    category: 'Typography',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildRacingNumberSvg('63', '#00D2BE', '#E2E8F0', '#121518'),
  },
  {
    id: 'num-12',
    name: 'Number 12',
    category: 'Typography',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildRacingNumberSvg('12', '#FFFFFF', '#00D2BE', '#121518'),
  },

  // Podiums & Circuit Maps
  {
    id: 'podium-ferrari',
    name: 'Monza Podium',
    category: 'Racing',
    themes: ['f1-ferrari'],
    viewBox: '0 0 120 120',
    defaultColor: '#DC0000',
    paths: [],
    svgMarkup: buildPodiumTrophySvg('#DC0000', 'P1 MONZA'),
  },
  {
    id: 'podium-mclaren',
    name: 'Papaya Podium',
    category: 'Racing',
    themes: ['f1-mclaren'],
    viewBox: '0 0 120 120',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildPodiumTrophySvg('#FF8000', 'P1 PAPAYA'),
  },
  {
    id: 'podium-mercedes',
    name: 'Silver Podium',
    category: 'Racing',
    themes: ['f1-mercedes'],
    viewBox: '0 0 120 120',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildPodiumTrophySvg('#00D2BE', 'P1 AERO'),
  },
  {
    id: 'circuit-ferrari',
    name: 'Circuit Map',
    category: 'Racing',
    themes: ['f1-ferrari'],
    viewBox: '0 0 140 100',
    defaultColor: '#DC0000',
    paths: [],
    svgMarkup: buildCircuitMapSvg('#DC0000'),
  },
  {
    id: 'circuit-mclaren',
    name: 'Track Sector',
    category: 'Racing',
    themes: ['f1-mclaren'],
    viewBox: '0 0 140 100',
    defaultColor: '#FF8000',
    paths: [],
    svgMarkup: buildCircuitMapSvg('#FF8000'),
  },
  {
    id: 'circuit-mercedes',
    name: 'Aero Circuit',
    category: 'Racing',
    themes: ['f1-mercedes'],
    viewBox: '0 0 140 100',
    defaultColor: '#00D2BE',
    paths: [],
    svgMarkup: buildCircuitMapSvg('#00D2BE'),
  },

  // =========================================================================
  // ANIME FRIEREN CHARACTERS, GROUP & SIGNATURE EQUIPMENT
  // =========================================================================
  ...frierenCharacterStickers,
  {
    id: 'frieren-party-group',
    name: "Hero's Party Trio",
    category: 'Characters',
    themes: ['anime-frieren'],
    viewBox: '0 0 180 110',
    defaultColor: '#6C8B74',
    paths: [],
    svgMarkup: buildFrierenGroupSvg(),
  },
  {
    id: 'frieren-eq-staff',
    name: "Frieren's Staff",
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#B91C1C',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('frieren-staff'),
  },
  {
    id: 'frieren-eq-fern-staff',
    name: "Fern's Staff",
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#9333EA',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('fern-staff'),
  },
  {
    id: 'frieren-eq-stark-axe',
    name: "Stark's Axe",
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#4B5563',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('stark-axe'),
  },
  {
    id: 'frieren-eq-himmel-sword',
    name: "Himmel's Sword",
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#D4AF37',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('himmel-sword'),
  },
  {
    id: 'frieren-eq-magic-circle',
    name: 'Zoltraak Circle',
    category: 'Fantasy',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#60A5FA',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('magic-circle'),
  },
  {
    id: 'frieren-eq-blue-flower',
    name: 'Blue-Moon Flower',
    category: 'Flowers',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#93C5FD',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('blue-moon-flower'),
  },
  {
    id: 'frieren-eq-grimoire',
    name: 'Ancient Grimoire',
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#78350F',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('grimoire'),
  },
  {
    id: 'frieren-eq-mimic',
    name: 'Mimic Chest',
    category: 'Objects',
    themes: ['anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#B45309',
    paths: [],
    svgMarkup: buildFrierenEquipmentSvg('mimic-chest'),
  },

  // =========================================================================
  // MUSIC ARTIST COLLECTIBLES & SONG THEME OBJECTS
  // =========================================================================
  {
    id: 'artist-lany-card',
    name: 'LANY Artist Card',
    category: 'People / Drivers / Artists',
    themes: ['music-lany'],
    viewBox: '0 0 120 140',
    defaultColor: '#FF6EA8',
    replaceableKey: 'artist-lany',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildArtistCardSvg('LANY', 'Malibu Nights · Indie Pop', '#2A1D2B', '#FF6EA8', 'synth'),
  },
  {
    id: 'artist-bruno-card',
    name: 'Bruno Artist Card',
    category: 'People / Drivers / Artists',
    themes: ['music-bruno'],
    viewBox: '0 0 120 140',
    defaultColor: '#D4AF37',
    replaceableKey: 'artist-bruno',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildArtistCardSvg('Bruno Mars', '24K Velvet Funk', '#4B0D1B', '#D4AF37', 'funk'),
  },
  {
    id: 'artist-bieber-card',
    name: 'Bieber Artist Card',
    category: 'People / Drivers / Artists',
    themes: ['music-bieber'],
    viewBox: '0 0 120 140',
    defaultColor: '#7C5CBF',
    replaceableKey: 'artist-bieber',
    isPlaceholder: true,
    paths: [],
    svgMarkup: buildArtistCardSvg('Justin Bieber', 'Contemporary Pop', '#2E2344', '#CBB9EE', 'pop'),
  },
  {
    id: 'music-disco-ball',
    name: '24K Disco Ball',
    category: 'Objects',
    themes: ['music-bruno'],
    viewBox: '0 0 120 120',
    defaultColor: '#D4AF37',
    paths: [],
    svgMarkup: buildMusicObjectSvg('disco-ball'),
  },
  {
    id: 'music-gold-shades',
    name: '24K Gold Shades',
    category: 'Objects',
    themes: ['music-bruno'],
    viewBox: '0 0 140 80',
    defaultColor: '#D4AF37',
    paths: [],
    svgMarkup: buildMusicObjectSvg('gold-shades'),
  },
  {
    id: 'music-stage-mic',
    name: 'Stage Microphone',
    category: 'Music',
    themes: ['music-lany', 'music-bruno', 'music-bieber'],
    viewBox: '0 0 120 120',
    defaultColor: '#18181B',
    paths: [],
    svgMarkup: buildMusicObjectSvg('stage-mic'),
  },
  {
    id: 'music-guitar',
    name: 'Dream Guitar',
    category: 'Music',
    themes: ['music-lany', 'music-bruno', 'music-bieber'],
    viewBox: '0 0 120 120',
    defaultColor: '#FF6EA8',
    paths: [],
    svgMarkup: buildMusicObjectSvg('guitar'),
  },
  {
    id: 'music-peach',
    name: 'Georgia Peach',
    category: 'Objects',
    themes: ['music-bieber'],
    viewBox: '0 0 120 120',
    defaultColor: '#FB923C',
    paths: [],
    svgMarkup: buildMusicObjectSvg('peach'),
  },
  {
    id: 'music-clock',
    name: 'Studio Timepiece',
    category: 'Objects',
    themes: ['music-bieber'],
    viewBox: '0 0 120 120',
    defaultColor: '#0F766E',
    paths: [],
    svgMarkup: buildMusicObjectSvg('clock'),
  },
  {
    id: 'music-lantern',
    name: 'Memory Lantern',
    category: 'Objects',
    themes: ['music-bieber', 'anime-frieren'],
    viewBox: '0 0 120 120',
    defaultColor: '#8B5CF6',
    paths: [],
    svgMarkup: buildMusicObjectSvg('lantern'),
  },
  {
    id: 'music-piano',
    name: 'Ballad Piano Keys',
    category: 'Music',
    themes: ['music-bruno'],
    viewBox: '0 0 140 90',
    defaultColor: '#202020',
    paths: [],
    svgMarkup: buildMusicObjectSvg('piano'),
  },
  {
    id: 'music-palm-moon',
    name: 'Malibu Moon & Palm',
    category: 'Music',
    themes: ['music-lany'],
    viewBox: '0 0 120 120',
    defaultColor: '#FDE68A',
    paths: [],
    svgMarkup: buildMusicObjectSvg('palm-moon'),
  },
  {
    id: 'music-cassette',
    name: 'Indie Cassette',
    category: 'Retro',
    themes: ['music-lany', 'basic-retro-90s'],
    viewBox: '0 0 140 90',
    defaultColor: '#F4A261',
    paths: [],
    svgMarkup: buildMusicObjectSvg('cassette'),
  },

  // =========================================================================
  // EXISTING VECTOR STICKERS (RACING, FANTASY, MUSIC, HEARTS, DOODLES, RETRO)
  // =========================================================================
  {
    id: 'racing-flag',
    name: 'Checkered Flag',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mclaren', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#FFFFFF',
    paths: [
      { d: 'M5 3v18', fill: 'none', stroke: 'current', strokeWidth: 2 },
      { d: 'M6 4h13l-2 4 2 4H6z', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M6 4h4v4H6z M14 4h4v4h-4z M10 8h4v4h-4z', fill: 'current' },
    ],
  },
  {
    id: 'racing-speedometer',
    name: 'Telemetry Gauge',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mclaren', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#DC0000',
    paths: [
      { d: 'M4 16a8 8 0 1 1 16 0', fill: 'none', stroke: 'current', strokeWidth: 2.2 },
      { d: 'M12 16l4.5-5.5', fill: 'none', stroke: 'current', strokeWidth: 2.2 },
      { d: 'M12 14.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', fill: 'current' },
    ],
  },
  {
    id: 'racing-tire-marks',
    name: 'Tire Tracks',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mclaren'],
    viewBox: '0 0 24 24',
    defaultColor: '#FF8000',
    paths: [
      { d: 'M4 19c4-6 9-10 15-14 M8 21c4-6 9-10 14-14', fill: 'none', stroke: 'current', strokeWidth: 2 },
      { d: 'M7 15l2 1 M11 11l2 1 M15 7l2 1', fill: 'none', stroke: 'current', strokeWidth: 1.5 },
    ],
  },
  {
    id: 'racing-chevrons',
    name: 'Speed Arrows',
    category: 'Racing',
    themes: ['f1-mclaren', 'f1-ferrari', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#FF8000',
    paths: [
      { d: 'M4 6l6 6-6 6M11 6l6 6-6 6M18 6l4 6-4 6', fill: 'none', stroke: 'current', strokeWidth: 2.2 },
    ],
  },
  {
    id: 'racing-aero-wing',
    name: 'Aero Wing',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#00D2BE',
    paths: [
      { d: 'M2 10h20l-3 5H5l-3-5z M7 10V7h10v3', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
  {
    id: 'racing-streak',
    name: 'Motion Streak',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mclaren', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#DC0000',
    paths: [
      { d: 'M2 8h16 M5 12h17 M3 16h12', fill: 'none', stroke: 'current', strokeWidth: 2.2 },
    ],
  },
  {
    id: 'racing-number-crest',
    name: 'Paddock Crest',
    category: 'Racing',
    themes: ['f1-ferrari', 'f1-mclaren', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#DC0000',
    paths: [
      { d: 'M5 4h14v9c0 4-7 7-7 7s-7-3-7-7V4z', fill: 'current' },
      { d: 'M9 9h6 M12 7v8', fill: 'none', stroke: 'current', strokeWidth: 1.6 },
    ],
  },
  {
    id: 'fantasy-moon',
    name: 'Crescent Moon',
    category: 'Fantasy',
    themes: ['anime-frieren', 'music-lany', 'music-bruno', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#C4A574',
    paths: [
      { d: 'M15.5 4.5A8 8 0 1 0 19.5 16a6.5 6.5 0 0 1-4-11.5z', fill: 'current' },
    ],
  },
  {
    id: 'fantasy-butterfly',
    name: 'Dream Butterfly',
    category: 'Fantasy',
    themes: ['anime-frieren', 'basic-scrapbook'],
    viewBox: '0 0 24 24',
    defaultColor: '#8FB5C9',
    paths: [
      { d: 'M12 12c-3-5-8-6-8-1 0 3 3 4 8 1zm0 0c3-5 8-6 8-1 0 3-3 4-8 1zm0 1c-2 2-5 5-3 7 2 1 3-2 3-7zm0 0c2 2 5 5 3 7-2 1-3-2-3-7z', fill: 'current' },
    ],
  },
  {
    id: 'fantasy-sigil',
    name: 'Arcane Compass',
    category: 'Fantasy',
    themes: ['anime-frieren'],
    viewBox: '0 0 24 24',
    defaultColor: '#6C8B74',
    paths: [
      { d: 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2z', fill: 'none', stroke: 'current', strokeWidth: 1.6 },
      { d: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z', fill: 'none', stroke: 'current', strokeWidth: 1.4 },
    ],
  },
  {
    id: 'fantasy-petal',
    name: 'Blue Moon Petal',
    category: 'Fantasy',
    themes: ['anime-frieren'],
    viewBox: '0 0 24 24',
    defaultColor: '#9DB8C9',
    paths: [
      { d: 'M12 3c4 4 5 10 0 17-5-7-4-13 0-17z', fill: 'current' },
    ],
  },
  {
    id: 'fantasy-leaf-sprig',
    name: 'Botanical Sprig',
    category: 'Fantasy',
    themes: ['anime-frieren', 'basic-scrapbook'],
    viewBox: '0 0 24 24',
    defaultColor: '#6C8B74',
    paths: [
      { d: 'M5 19C9 15 14 10 19 5', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M10 14c-3-1-4-4-2-5 2-1 4 2 2 5z M14 10c1-3 4-4 5-2 1 2-2 4-5 2z', fill: 'current' },
    ],
  },
  {
    id: 'flower-daisy',
    name: 'Blue-Moon Daisy',
    category: 'Flowers',
    themes: ['anime-frieren', 'basic-scrapbook', 'basic-love-notes', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#8FB5C9',
    paths: [
      {
        d: 'M12 2c1.4 0 2.5 1.8 2.5 4 0 .7-.1 1.4-.3 2 .6-.3 1.3-.5 2-.5 2.2 0 4 1.1 4 2.5s-1.8 2.5-4 2.5c-.7 0-1.4-.2-2-.5.2.6.3 1.3.3 2 0 2.2-1.1 4-2.5 4s-2.5-1.8-2.5-4c0-.7.1-1.4.3-2-.6.3-1.3.5-2 .5-2.2 0-4-1.1-4-2.5s1.8-2.5 4-2.5c.7 0 1.4.2 2 .5-.2-.6-.3-1.3-.3-2 0-2.2 1.1-4 2.5-4z',
        fill: 'current',
      },
      { d: 'M12 10.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z', fill: 'white' },
    ],
  },
  {
    id: 'flower-tulip',
    name: 'Pressed Tulip',
    category: 'Flowers',
    themes: ['anime-frieren', 'basic-love-notes', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#D87093',
    paths: [
      { d: 'M12 3c-2.5 2-4 4.8-4 7.5a4 4 0 0 0 8 0C16 7.8 14.5 5 12 3z M8 8.5C6.2 9.2 5 11 5 13c0 2.2 1.8 4 4 4h6c2.2 0 4-1.8 4-4 0-2-1.2-3.8-3-4.5', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M12 17v5', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
  {
    id: 'music-notes',
    name: 'Melody Notes',
    category: 'Music',
    themes: ['music-lany', 'music-bruno', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#FF6EA8',
    paths: [
      { d: 'M9 17V6l10-2v11', fill: 'none', stroke: 'current', strokeWidth: 2 },
      { d: 'M7 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M17 17.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z', fill: 'current' },
    ],
  },
  {
    id: 'music-vinyl',
    name: 'Funk Vinyl Disc',
    category: 'Music',
    themes: ['music-bruno', 'basic-retro-90s'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4AF37',
    paths: [
      { d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 7a3 3 0 1 1 0 6 3 3 0 0 1 0-6z', fill: 'none', stroke: 'current', strokeWidth: 2 },
      { d: 'M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z', fill: 'current' },
    ],
  },
  {
    id: 'music-sunburst',
    name: '24K Sunburst',
    category: 'Music',
    themes: ['music-bruno', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4AF37',
    paths: [
      { d: 'M12 2v5M12 17v5M2 12h5M17 12h5M4.9 4.9l3.5 3.5M15.6 15.6l3.5 3.5M19.1 4.9l-3.5 3.5M8.4 15.6l-3.5 3.5', fill: 'none', stroke: 'current', strokeWidth: 2 },
      { d: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', fill: 'current' },
    ],
  },
  {
    id: 'music-neon-cloud',
    name: 'Malibu Cloud',
    category: 'Music',
    themes: ['music-lany', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#8BC6FC',
    paths: [
      { d: 'M6.5 18.5h11a3.8 3.8 0 0 0 .8-7.5A5.2 5.2 0 0 0 8 9.2 4 4 0 0 0 6.5 18.5z', fill: 'current' },
    ],
  },
  {
    id: 'heart-solid',
    name: 'Classic Heart',
    category: 'Hearts',
    themes: ['music-lany', 'music-bieber', 'basic-love-notes'],
    viewBox: '0 0 24 24',
    defaultColor: '#E11D48',
    paths: [
      { d: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z', fill: 'current' },
    ],
  },
  {
    id: 'heart-filled',
    name: 'Pop Heart',
    category: 'Hearts',
    themes: ['music-lany', 'music-bruno', 'music-bieber', 'basic-love-notes'],
    viewBox: '0 0 24 24',
    defaultColor: '#EC4899',
    paths: [
      { d: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z', fill: 'current' },
    ],
  },
  {
    id: 'heart-outline',
    name: 'Neon Heart',
    category: 'Hearts',
    themes: ['music-lany', 'music-bieber', 'basic-love-notes'],
    viewBox: '0 0 24 24',
    defaultColor: '#FF6EA8',
    paths: [
      { d: 'M12 20.5s-8.5-5.3-8.5-11.2A4.8 4.8 0 0 1 8.3 4.5c1.7 0 3.1.9 3.7 2.1.6-1.2 2-2.1 3.7-2.1a4.8 4.8 0 0 1 4.8 4.8c0 5.9-8.5 11.2-8.5 11.2z', fill: 'none', stroke: 'current', strokeWidth: 2 },
    ],
  },
  {
    id: 'heart-envelope',
    name: 'Love Note',
    category: 'Hearts',
    themes: ['basic-love-notes', 'basic-scrapbook'],
    viewBox: '0 0 24 24',
    defaultColor: '#C9546E',
    paths: [
      { d: 'M3 6h18v12H3z', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M3 6l9 7 9-7', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M12 13.5l-1.8-1.6a1.4 1.4 0 0 1 1.8-2 1.4 1.4 0 0 1 1.8 2L12 13.5z', fill: 'current' },
    ],
  },
  {
    id: 'star-four',
    name: 'North Star',
    category: 'Stars',
    themes: ['anime-frieren', 'music-lany', 'f1-mercedes', 'music-bieber', 'music-bruno'],
    viewBox: '0 0 24 24',
    defaultColor: '#C4A574',
    paths: [
      { d: 'M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2z', fill: 'current' },
    ],
  },
  {
    id: 'star-five',
    name: 'Disco Star',
    category: 'Stars',
    themes: ['music-bruno', 'f1-ferrari', 'basic-retro-90s'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4AF37',
    paths: [
      { d: 'M12 2.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.3l-5.8 3.1 1.1-6.5L2.6 9.3l6.5-.9L12 2.5z', fill: 'current' },
    ],
  },
  {
    id: 'particle-sparkle-trio',
    name: 'Glitter Trio',
    category: 'Particles',
    themes: ['anime-frieren', 'music-lany', 'music-bruno', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4AF37',
    paths: [
      { d: 'M10 3l1.4 4.6L16 9l-4.6 1.4L10 15l-1.4-4.6L4 9l4.6-1.4L10 3z', fill: 'current' },
      { d: 'M18.5 13l.8 2.7 2.7.8-2.7.8-.8 2.7-.8-2.7-2.7-.8 2.7-.8.8-2.7z', fill: 'current' },
    ],
  },
  {
    id: 'particle-burst',
    name: 'Racing Spark',
    category: 'Particles',
    themes: ['f1-ferrari', 'f1-mclaren', 'music-bruno'],
    viewBox: '0 0 24 24',
    defaultColor: '#FF8000',
    paths: [
      { d: 'M12 2v20M2 12h20M5.2 5.2l13.6 13.6M18.8 5.2L5.2 18.8', fill: 'none', stroke: 'current', strokeWidth: 2 },
    ],
  },
  {
    id: 'doodle-tape',
    name: 'Washi Tape',
    category: 'Doodles',
    themes: ['basic-scrapbook', 'music-bieber', 'basic-polaroid'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4BC94',
    paths: [
      { d: 'M3 8h18l-1 8H4l-1-8z', fill: 'current' },
    ],
  },
  {
    id: 'doodle-paperclip',
    name: 'Brass Paperclip',
    category: 'Doodles',
    themes: ['basic-scrapbook', 'basic-minimal-editorial'],
    viewBox: '0 0 24 24',
    defaultColor: '#C4A574',
    paths: [
      { d: 'M16 7v9a4 4 0 0 1-8 0V6a2.5 2.5 0 0 1 5 0v9a1 1 0 0 1-2 0V7', fill: 'none', stroke: 'current', strokeWidth: 1.9 },
    ],
  },
  {
    id: 'doodle-swirl',
    name: 'Hand Loop',
    category: 'Doodles',
    themes: ['music-bieber', 'basic-scrapbook', 'music-lany'],
    viewBox: '0 0 24 24',
    defaultColor: '#7C5CBF',
    paths: [
      { d: 'M4 15c2.5-6 7.5-7 9-3 1.2 3.2-3 5.5-4.5 2.5-1.4-2.8 2-6.5 6-5.5 3.5.9 4.5 4.8 5.5 7', fill: 'none', stroke: 'current', strokeWidth: 2 },
    ],
  },
  {
    id: 'doodle-crown',
    name: 'Sketch Crown',
    category: 'Doodles',
    themes: ['music-bruno', 'music-bieber'],
    viewBox: '0 0 24 24',
    defaultColor: '#D4AF37',
    paths: [
      { d: 'M3 18h18l-1.5-9-4.5 4-3-6-3 6-4.5-4L3 18z', fill: 'none', stroke: 'current', strokeWidth: 2 },
    ],
  },
  {
    id: 'doodle-bow',
    name: 'Silk Ribbon',
    category: 'Doodles',
    themes: ['basic-love-notes', 'anime-frieren', 'music-lany'],
    viewBox: '0 0 24 24',
    defaultColor: '#EC4899',
    paths: [
      { d: 'M12 12c-3-4-7-5-8-2s2 5 8 2zm0 0c3-4 7-5 8-2s-2 5-8 2zm-1 1l-3 7m5-7l3 7', fill: 'none', stroke: 'current', strokeWidth: 1.9 },
    ],
  },
  {
    id: 'shape-checkered',
    name: 'Checker Tile',
    category: 'Shapes',
    themes: ['f1-ferrari', 'f1-mclaren', 'basic-retro-90s'],
    viewBox: '0 0 24 24',
    defaultColor: '#FFFFFF',
    paths: [
      { d: 'M3 3h6v6H3z M15 3h6v6h-6z M9 9h6v6H9z M3 15h6v6H3z M15 15h6v6h-6z', fill: 'current' },
    ],
  },
  {
    id: 'shape-arch',
    name: 'Gallery Arch',
    category: 'Shapes',
    themes: ['anime-frieren', 'basic-minimal-editorial', 'basic-minimal'],
    viewBox: '0 0 24 24',
    defaultColor: '#C4A574',
    paths: [
      { d: 'M5 21V11a7 7 0 0 1 14 0v10H5z', fill: 'none', stroke: 'current', strokeWidth: 2 },
    ],
  },
  {
    id: 'type-badge-01',
    name: 'Frame 01 Tag',
    category: 'Typography',
    themes: ['basic-film-roll', 'basic-contact-sheet', 'f1-mercedes'],
    viewBox: '0 0 24 24',
    defaultColor: '#202020',
    paths: [
      { d: 'M3 7h18v10H3z', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M8 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4z M15 9v6 M13.5 10.5L15 9', fill: 'none', stroke: 'current', strokeWidth: 1.6 },
    ],
  },
  {
    id: 'type-plus-mark',
    name: 'Crop Crosshair',
    category: 'Typography',
    themes: ['f1-mercedes', 'basic-darkroom', 'basic-minimal'],
    viewBox: '0 0 24 24',
    defaultColor: '#00D2BE',
    paths: [
      { d: 'M12 4v16M4 12h16M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', fill: 'none', stroke: 'current', strokeWidth: 1.6 },
    ],
  },
  {
    id: 'retro-cassette',
    name: '90s Mixtape',
    category: 'Retro',
    themes: ['basic-retro-90s', 'music-bruno'],
    viewBox: '0 0 24 24',
    defaultColor: '#D95D39',
    paths: [
      { d: 'M3 6h18v12H3z M7.5 12a1.5 1.5 0 1 0 0 .01z M16.5 12a1.5 1.5 0 1 0 0 .01z M8 15h8', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
  {
    id: 'retro-smiley',
    name: 'Pop Smiley',
    category: 'Retro',
    themes: ['music-bieber', 'basic-retro-90s'],
    viewBox: '0 0 24 24',
    defaultColor: '#F59E0B',
    paths: [
      { d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20z', fill: 'current' },
      { d: 'M9 9.5a1 1 0 1 0 0 .01z M15 9.5a1 1 0 1 0 0 .01z', fill: 'white' },
      { d: 'M8.5 14c1 1.6 2.3 2.3 3.5 2.3s2.5-.7 3.5-2.3', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
  {
    id: 'retro-camera',
    name: 'Rangefinder Cam',
    category: 'Retro',
    themes: ['basic-vintage-camera', 'basic-polaroid', 'basic-film-roll'],
    viewBox: '0 0 24 24',
    defaultColor: '#202020',
    paths: [
      { d: 'M4 7a2 2 0 0 1 2-2h2l1.5-2h5L16 5h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
      { d: 'M12 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
  {
    id: 'retro-film-canister',
    name: '35mm Canister',
    category: 'Retro',
    themes: ['basic-film-roll', 'basic-darkroom', 'basic-contact-sheet'],
    viewBox: '0 0 24 24',
    defaultColor: '#D99B4E',
    paths: [
      { d: 'M6 6h10v14H6z M8 3h6v3H8z M16 9h3v7h-3', fill: 'none', stroke: 'current', strokeWidth: 1.8 },
    ],
  },
];

export function getStickerById(id: string): StickerDef | undefined {
  return STICKERS.find((s) => s.id === id);
}

export function getStickersForTheme(
  themeId: string | null,
  preferredIds?: string[]
): StickerDef[] {
  if (!themeId) return STICKERS;
  const preferredSet = new Set(preferredIds || []);
  const matched = STICKERS.filter(
    (s) => preferredSet.has(s.id) || s.themes.includes(themeId)
  );
  // Put preferred theme assets first so key fan stickers show at top
  return matched
    .sort((a, b) => {
      const aPref = preferredSet.has(a.id) ? 0 : 1;
      const bPref = preferredSet.has(b.id) ? 0 : 1;
      return aPref - bPref;
    });
}

export function getStickerPreviewUrl(
  def: StickerDef,
  customAssetPhotos?: Record<string, string>,
  customImageDataUrl?: string,
  f1Rosters?: F1DriverProfile[]
): string | null {
  if (customImageDataUrl) return customImageDataUrl;
  if (def.replaceableKey && customAssetPhotos?.[def.replaceableKey]) {
    return customAssetPhotos[def.replaceableKey];
  }
  if (def.driverProfileId && f1Rosters) {
    const edited = f1Rosters.find((d) => d.id === def.driverProfileId);
    if (edited) {
      const teamColor =
        edited.teamId === 'ferrari'
          ? '#DC0000'
          : edited.teamId === 'mclaren'
            ? '#FF8000'
            : '#00D2BE';
      const accentColor =
        edited.teamId === 'ferrari'
          ? '#FACC15'
          : edited.teamId === 'mclaren'
            ? '#38BDF8'
            : '#FFFFFF';
      return svgToDataUrl(
        buildDriverBadgeSvg(
          edited.name,
          edited.number,
          teamColor,
          accentColor,
          edited.suitColor,
          edited.nationality
        )
      );
    }
  }
  if (def.svgMarkup) {
    return svgToDataUrl(def.svgMarkup);
  }
  return null;
}
