export type RouteId =
  | 'home'
  | 'classic-booth'
  | 'live-booth'
  | 'themes'
  | 'studio'
  | 'custom-studio'
  | 'export'
  | 'print-sheet'
  | 'settings';

export type ThemeCategory =
  | 'Formula 1'
  | 'Anime'
  | 'Music'
  | 'Songs'
  | 'Basic'
  | 'Retro'
  | 'Romantic'
  | 'Film'
  | 'Scrapbook'
  | 'Custom';

export type PrintPresetId =
  | 'strip-2x6'
  | '3r'
  | '4r'
  | '5r'
  | 'square-4x4'
  | 'a4'
  | 'custom';

export type PrintUnit = 'in' | 'cm' | 'mm';

export interface PrintFormatSpec {
  id: PrintPresetId;
  label: string;
  shortLabel: string;
  width: number;
  height: number;
  unit: PrintUnit;
  dpi: number;
}

export interface PhotoAsset {
  id: string;
  dataUrl: string;
  width: number;
  height: number;
  source: 'camera' | 'upload' | 'sample' | 'live-frame';
  createdAt: number;
  label?: string;
}

export interface PhotoSlot {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  borderRadius: number;
  photoId: string | null;
  panX: number;
  panY: number;
  zoom: number;
  photoRotation: number;
}

export type FilterPresetId =
  | 'original'
  | 'bw'
  | 'vintage'
  | 'film'
  | 'warm'
  | 'cool'
  | 'soft'
  | 'fade'
  | 'retro'
  | 'grain'
  | 'cinematic';

export interface PhotoAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  temperature: number;
  blur: number;
  vignette: number;
  grain: number;
  fade: number;
}

export type FilmFrameStyle =
  | 'none'
  | 'film-35mm'
  | 'polaroid'
  | 'minimal-double'
  | 'racing-stripe'
  | 'carbon-bezel'
  | 'storybook-arch'
  | 'neon-glow'
  | 'disco-gold'
  | 'torn-paper';

export interface FrameConfig {
  borderColor: string;
  borderThickness: number;
  borderRadius: number;
  innerBorderColor: string;
  innerBorderWidth: number;
  shadow: number;
  padding: number;
  spacing: number;
  filmStyle: FilmFrameStyle;
}

export type BackgroundPatternId =
  | 'none'
  | 'carbon-fiber'
  | 'grid'
  | 'dots'
  | 'checker'
  | 'stripes'
  | 'stars'
  | 'film-holes'
  | 'paper-grain'
  | 'sunburst'
  | 'botanical';

export interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'pattern' | 'image' | 'transparent';
  color: string;
  gradientFrom: string;
  gradientTo: string;
  gradientAngle: number;
  patternId: BackgroundPatternId;
  patternColor: string;
  imageDataUrl?: string;
}

export type FontChoice =
  | 'Plus Jakarta Sans'
  | 'Bricolage Grotesque'
  | 'Cormorant Garamond'
  | 'Playfair Display'
  | 'Barlow Condensed'
  | 'Oswald'
  | 'JetBrains Mono';

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontFamily: FontChoice;
  fontSize: number;
  color: string;
  align: 'left' | 'center' | 'right';
  letterSpacing: number;
  rotation: number;
  shadow: boolean;
  outlineColor: string;
  outlineWidth: number;
  bold: boolean;
  italic: boolean;
}

export type AssetCategory =
  | 'People / Drivers / Artists'
  | 'Characters'
  | 'Vehicles'
  | 'Logos'
  | 'Objects'
  | 'Decorations'
  | 'Particles'
  | 'Typography'
  | 'Frames'
  | 'Backgrounds'
  | 'Captions';

export type StickerCategory =
  | 'Theme Stickers'
  | 'People / Drivers / Artists'
  | 'Characters'
  | 'Vehicles'
  | 'Logos'
  | 'Objects'
  | 'Particles'
  | 'Shapes'
  | 'Doodles'
  | 'Typography'
  | 'Flowers'
  | 'Hearts'
  | 'Stars'
  | 'Music'
  | 'Racing'
  | 'Fantasy'
  | 'Retro';

export interface StickerLayer {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  size: number;
  rotation: number;
  color: string;
  opacity: number;
  locked?: boolean;
  customImageDataUrl?: string;
  label?: string;
}

export type DecorationKind =
  | 'speed-lines'
  | 'racing-grid'
  | 'frieren-floral'
  | 'star-constellation'
  | 'film-sprockets'
  | 'disco-spark'
  | 'tape-corners'
  | 'number-badge'
  | 'date-stamp'
  | 'light-leak-warm'
  | 'neon-frame-glow';

export interface DecorationLayer {
  id: string;
  kind: DecorationKind;
  color: string;
  secondaryColor?: string;
  opacity: number;
  label?: string;
}

export type ParticlePresetId =
  | 'none'
  | 'ferrari-sparks'
  | 'mclaren-trails'
  | 'mercedes-aero'
  | 'frieren-petals'
  | 'lany-dream'
  | 'bruno-disco'
  | 'bieber-lavender'
  | 'film-dust'
  | 'light-leak';

export interface ParticleConfig {
  enabled: boolean;
  preset: ParticlePresetId;
  intensity: number; // 0.1 to 1.0
  opacity: number; // 0.1 to 1.0
  size: number; // 0.5 to 2.0
  density: number; // 12 to 60
  primaryColor: string;
  secondaryColor: string;
}

export interface F1DriverProfile {
  id: string;
  teamId: 'ferrari' | 'mclaren' | 'mercedes';
  name: string;
  number: string;
  nationality: string;
  role: string;
  helmetPrimary: string;
  helmetSecondary: string;
  suitColor: string;
  replaceableKey: string;
}

export interface AnimeCharacterVariation {
  id: string;
  label: string;
  style: 'illustration' | 'chibi';
  pose: string;
  stickerId: string;
}

export interface AnimeCharacterProfile {
  id: string;
  seriesId: string;
  name: string;
  role: string;
  weaponName: string;
  weaponStickerId: string;
  accentColor: string;
  variations: AnimeCharacterVariation[];
}

export interface AnimeCollection {
  id: string;
  title: string;
  subtitle: string;
  characters: AnimeCharacterProfile[];
  equipmentStickerIds: string[];
}

export interface SongMiniTheme {
  id: string;
  artistThemeId: string;
  artistName: string;
  title: string;
  mood: string;
  accentColor: string;
  previewBg: string;
  previewText: string;
  fontFamily: FontChoice;
  frame: Partial<FrameConfig>;
  background: BackgroundConfig;
  particles: ParticleConfig;
  filter: FilterPresetId;
  decorations: DecorationLayer[];
  captionText: string;
  stickerIds: string[];
  defaultStickers: Omit<StickerLayer, 'id'>[];
}

export interface ThemeLayoutVariant {
  id: string;
  label: string;
  formatId: PrintPresetId;
  slotCount: number;
  customSlots?: Omit<PhotoSlot, 'photoId'>[];
}

export interface ThemeFrameVariant {
  id: string;
  label: string;
  frame: Partial<FrameConfig>;
}

export interface ThemeBackgroundVariant {
  id: string;
  label: string;
  background: Partial<BackgroundConfig>;
}

export interface ThemePack {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  category: ThemeCategory;
  accentColor: string;
  previewBg: string;
  previewText: string;
  fontFamily: FontChoice;
  defaultFormatId: PrintPresetId;
  layouts: ThemeLayoutVariant[];
  frame: FrameConfig;
  frameVariants: ThemeFrameVariant[];
  background: BackgroundConfig;
  backgroundVariants: ThemeBackgroundVariant[];
  filter: FilterPresetId;
  adjustments: Partial<PhotoAdjustments>;
  decorations: DecorationLayer[];
  particles: ParticleConfig;
  themeStickerIds: string[];
  captions?: string[];
  f1TeamId?: 'ferrari' | 'mclaren' | 'mercedes';
  animeSeriesId?: 'frieren';
  songThemes?: SongMiniTheme[];
  defaultTexts: Omit<TextLayer, 'id'>[];
  defaultStickers: Omit<StickerLayer, 'id'>[];
}

export interface ProjectDocument {
  id: string;
  name: string;
  themeId: string | null;
  songId?: string | null;
  accentColor: string;
  format: PrintFormatSpec;
  isCustomStudio: boolean;
  slots: PhotoSlot[];
  filter: FilterPresetId;
  adjustments: PhotoAdjustments;
  frame: FrameConfig;
  background: BackgroundConfig;
  particles: ParticleConfig;
  texts: TextLayer[];
  stickers: StickerLayer[];
  decorations: DecorationLayer[];
  updatedAt: number;
}

export interface SavedCreation {
  id: string;
  title: string;
  thumbnailDataUrl: string;
  formatLabel: string;
  pixelWidth: number;
  pixelHeight: number;
  widthIn: number;
  heightIn: number;
  project: ProjectDocument;
  createdAt: number;
}

export interface PrintSheetItem {
  id: string;
  creationId: string;
  title: string;
  imageDataUrl: string;
  widthIn: number;
  heightIn: number;
  xIn: number;
  yIn: number;
  scale: number;
  rotation: number;
}

export interface AppSettings {
  defaultTimer: 3 | 5 | 10;
  preferredFacing: 'user' | 'environment';
  mirrorFrontCamera: boolean;
  defaultDpi: 150 | 300 | 600;
  defaultLiveDuration: 2 | 3 | 5;
}
