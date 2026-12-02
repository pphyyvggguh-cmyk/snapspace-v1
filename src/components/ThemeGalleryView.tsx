import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Heart,
  ImagePlus,
  Layers,
  Music,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { ANIME_COLLECTIONS, SONG_COLLECTIONS } from '../data/fanCollections';
import {
  getStickerById,
  getStickerPreviewUrl,
  getStickersForTheme,
} from '../data/stickers';
import { SAMPLE_PHOTOS, THEMES, THEME_CATEGORIES } from '../data/themes';
import {
  F1DriverProfile,
  PhotoAsset,
  SongMiniTheme,
  ThemeCategory,
  ThemePack,
} from '../types/snapspace';
import {
  buildCanvasBackgroundStyle,
  buildCanvasPatternStyle,
  buildFrameExtraShadow,
} from '../utils/canvasStyles';
import { generateParticleInstances } from '../utils/particles';
import { buildFilterCss, generateLayoutSlots } from '../utils/printMath';
import { loadFavoriteThemeIds, saveFavoriteThemeIds } from '../utils/storage';

interface ThemeGalleryViewProps {
  photos: PhotoAsset[];
  f1Rosters: F1DriverProfile[];
  customAssetPhotos: Record<string, string>;
  onUpdateF1Rosters: (rosters: F1DriverProfile[]) => void;
  onUpdateCustomAssetPhoto: (key: string, dataUrl: string | null) => void;
  onApplyTheme: (
    theme: ThemePack,
    variantId: string,
    frameVariantId?: string,
    backgroundVariantId?: string
  ) => void;
  onApplySongTheme: (song: SongMiniTheme) => void;
  onOpenCustomStudio: () => void;
}

type ModalInspectTab =
  | 'layouts'
  | 'frames'
  | 'backgrounds'
  | 'stickers'
  | 'roster'
  | 'characters'
  | 'songs';

export const MiniThemePreview: React.FC<{
  theme: ThemePack;
  photos: PhotoAsset[];
  variantId?: string;
  frameVariantId?: string;
  backgroundVariantId?: string;
  maxHeightClass?: string;
  customAssetPhotos?: Record<string, string>;
  f1Rosters?: F1DriverProfile[];
}> = ({
  theme,
  photos,
  variantId,
  frameVariantId,
  backgroundVariantId,
  maxHeightClass = 'max-h-56',
  customAssetPhotos,
  f1Rosters,
}) => {
  const variant =
    theme.layouts.find((l) => l.id === variantId) || theme.layouts[0];
  const chosenFrame = frameVariantId
    ? theme.frameVariants.find((f) => f.id === frameVariantId)
    : undefined;
  const frame = chosenFrame ? { ...theme.frame, ...chosenFrame.frame } : theme.frame;

  const chosenBg = backgroundVariantId
    ? theme.backgroundVariants.find((b) => b.id === backgroundVariantId)
    : undefined;
  const bg = chosenBg
    ? { ...theme.background, ...chosenBg.background }
    : theme.background;

  const pool = photos.length > 0 ? photos : SAMPLE_PHOTOS;
  const slots = variant?.customSlots
    ? variant.customSlots
    : generateLayoutSlots(
        variant?.slotCount || 4,
        variant?.formatId || theme.defaultFormatId,
        frame.padding,
        frame.spacing
      );
  const isStrip = (variant?.formatId || theme.defaultFormatId) === 'strip-2x6';
  const filterCss = buildFilterCss(theme.filter, {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    temperature: 0,
    blur: 0,
    vignette: 0,
    grain: 0,
    fade: 0,
    ...theme.adjustments,
  });

  const bgStyle = buildCanvasBackgroundStyle(bg);
  const patternStyle = buildCanvasPatternStyle(bg, true);
  const frameShadow = buildFrameExtraShadow(frame);
  const particles = useMemo(
    () => generateParticleInstances(theme.particles).slice(0, 18),
    [theme.particles]
  );

  return (
    <div
      style={{
        ...bgStyle,
        aspectRatio: isStrip ? '1 / 2.2' : '2 / 3',
      }}
      className={`relative mx-auto h-full ${maxHeightClass} overflow-hidden rounded-sm shadow-md border border-black/10`}
    >
      {patternStyle && (
        <div className="absolute inset-0 pointer-events-none" style={patternStyle} />
      )}

      {/* Photo Slots */}
      {slots.map((slot, idx) => {
        const photo = pool[idx % pool.length];
        const borderPx = Math.max(1, frame.borderThickness * 0.35);
        return (
          <div
            key={slot.id}
            style={{
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              width: `${slot.w}%`,
              height: `${slot.h}%`,
              transform: `rotate(${slot.rotation}deg)`,
              backgroundColor: frame.borderColor,
              paddingTop: `${borderPx}px`,
              paddingLeft: `${borderPx}px`,
              paddingRight: `${borderPx}px`,
              paddingBottom:
                frame.filmStyle === 'polaroid'
                  ? `${Math.max(borderPx * 2.4, 7)}px`
                  : `${borderPx}px`,
              borderRadius: `${slot.borderRadius * 0.4}px`,
              boxShadow: frameShadow,
            }}
            className="absolute overflow-hidden z-10"
          >
            <div
              className="w-full h-full overflow-hidden"
              style={{
                border:
                  frame.innerBorderWidth > 0
                    ? `1px solid ${frame.innerBorderColor}`
                    : undefined,
              }}
            >
              <img
                src={photo.dataUrl}
                alt={`${theme.name} sample ${idx + 1}`}
                style={{
                  filter: filterCss,
                  objectPosition: `${50 - (slot.panX || 0) * 0.5}% ${50 - (slot.panY ?? 36) * 0.5}%`,
                }}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        );
      })}

      {/* Mini Particle Accents */}
      {particles.map((pt) => (
        <div
          key={pt.id}
          style={{
            left: `${pt.xPct}%`,
            top: `${pt.yPct}%`,
            opacity: pt.alpha * 0.9,
            width: pt.shape === 'streak' ? '9px' : `${Math.max(2.5, pt.radius * 1.4)}px`,
            height: pt.shape === 'streak' ? '1.5px' : `${Math.max(2.5, pt.radius * 1.4)}px`,
            backgroundColor: pt.color,
            transform: `translate(-50%, -50%) rotate(${pt.angleDeg}deg)`,
            borderRadius: '999px',
          }}
          className="absolute pointer-events-none z-20"
        />
      ))}

      {/* Mini Decorations */}
      {theme.decorations.map((deco) => {
        if (deco.kind === 'number-badge' && deco.label) {
          return (
            <div
              key={deco.id}
              style={{
                backgroundColor: deco.color,
                color: deco.secondaryColor || '#FFFFFF',
              }}
              className="absolute bottom-1.5 right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center font-racing font-bold text-[6px] z-20"
            >
              {deco.label}
            </div>
          );
        }
        if (deco.kind === 'date-stamp' && deco.label) {
          return (
            <div
              key={deco.id}
              style={{ color: deco.color }}
              className="absolute top-1 right-1.5 font-stamp text-[5px] font-bold z-20"
            >
              {deco.label}
            </div>
          );
        }
        if (deco.kind === 'racing-grid') {
          return (
            <div
              key={deco.id}
              style={{
                opacity: deco.opacity,
                backgroundImage: `linear-gradient(90deg, ${deco.color} 50%, transparent 50%)`,
                backgroundSize: '6px 3px',
              }}
              className="absolute top-0 left-0 right-0 h-1 z-20"
            />
          );
        }
        if (deco.kind === 'speed-lines') {
          return (
            <div
              key={deco.id}
              style={{ backgroundColor: deco.color, opacity: deco.opacity }}
              className="absolute top-1 left-0 w-1/3 h-0.5 z-20"
            />
          );
        }
        return null;
      })}

      {/* Mini Default Stickers */}
      {theme.defaultStickers.map((stk, i) => {
        const def = getStickerById(stk.stickerId);
        if (!def) return null;
        const previewUrl = getStickerPreviewUrl(
          def,
          customAssetPhotos,
          stk.customImageDataUrl,
          f1Rosters
        );
        return (
          <div
            key={`${stk.stickerId}-${i}`}
            style={{
              left: `${stk.x}%`,
              top: `${stk.y}%`,
              width: `${Math.max(10, stk.size)}%`,
              aspectRatio: '1',
              transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
              opacity: stk.opacity,
            }}
            className="absolute pointer-events-none z-20"
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt={def.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <svg viewBox={def.viewBox} className="w-full h-full">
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
                  />
                ))}
              </svg>
            )}
          </div>
        );
      })}

      {theme.defaultTexts[0] && (
        <div
          style={{
            color: theme.defaultTexts[0].color,
            fontFamily: `"${theme.defaultTexts[0].fontFamily}", sans-serif`,
          }}
          className="absolute bottom-1 left-0 right-0 text-center text-[7px] font-bold tracking-wider truncate px-2 z-20"
        >
          {theme.defaultTexts[0].text}
        </div>
      )}
    </div>
  );
};

const MiniSongPreview: React.FC<{
  song: SongMiniTheme;
  photos: PhotoAsset[];
}> = ({ song, photos }) => {
  const pool = photos.length > 0 ? photos : SAMPLE_PHOTOS;
  const slots = generateLayoutSlots(4, 'strip-2x6', 6.5, 2.5);
  const bgStyle = buildCanvasBackgroundStyle(song.background);
  const patternStyle = buildCanvasPatternStyle(song.background, true);
  const filterCss = buildFilterCss(song.filter, {
    brightness: 0,
    contrast: 0,
    saturation: 0,
    temperature: 0,
    blur: 0,
    vignette: 0,
    grain: 0,
    fade: 0,
  });

  return (
    <div
      style={{ ...bgStyle, aspectRatio: '1 / 2.2' }}
      className="relative mx-auto h-full max-h-52 overflow-hidden rounded-sm shadow-md border border-black/10"
    >
      {patternStyle && (
        <div className="absolute inset-0 pointer-events-none" style={patternStyle} />
      )}
      {slots.map((slot, idx) => {
        const photo = pool[idx % pool.length];
        return (
          <div
            key={slot.id}
            style={{
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              width: `${slot.w}%`,
              height: `${slot.h}%`,
              backgroundColor: song.frame.borderColor || '#FFFFFF',
              padding: '2px',
              borderRadius: '2px',
            }}
            className="absolute overflow-hidden z-10"
          >
            <img
              src={photo.dataUrl}
              alt={`${song.title} frame ${idx + 1}`}
              style={{
                filter: filterCss,
                objectPosition: '50% 32%',
              }}
              className="w-full h-full object-cover"
            />
          </div>
        );
      })}
      {song.defaultStickers.map((stk, i) => {
        const def = getStickerById(stk.stickerId);
        if (!def) return null;
        const previewUrl = getStickerPreviewUrl(def);
        return (
          <div
            key={`${stk.stickerId}-${i}`}
            style={{
              left: `${stk.x}%`,
              top: `${stk.y}%`,
              width: `${Math.max(11, stk.size)}%`,
              aspectRatio: '1',
              transform: `translate(-50%, -50%) rotate(${stk.rotation}deg)`,
            }}
            className="absolute pointer-events-none z-20"
          >
            {previewUrl ? (
              <img src={previewUrl} alt={def.name} className="w-full h-full object-contain" />
            ) : (
              <svg viewBox={def.viewBox} className="w-full h-full">
                {def.paths.map((p, idx) => (
                  <path
                    key={idx}
                    d={p.d}
                    fill={p.fill === 'current' ? stk.color : p.fill === 'white' ? '#FFFFFF' : 'none'}
                    stroke={p.stroke === 'current' ? stk.color : 'none'}
                    strokeWidth={p.strokeWidth || 2}
                  />
                ))}
              </svg>
            )}
          </div>
        );
      })}
      <div
        style={{
          color: song.previewText,
          fontFamily: `"${song.fontFamily}", sans-serif`,
        }}
        className="absolute bottom-1 left-0 right-0 text-center text-[6.5px] font-bold tracking-wider truncate px-1.5 z-20"
      >
        {song.captionText}
      </div>
    </div>
  );
};

export const ThemeGalleryView: React.FC<ThemeGalleryViewProps> = ({
  photos,
  f1Rosters,
  customAssetPhotos,
  onUpdateF1Rosters,
  onUpdateCustomAssetPhoto,
  onApplyTheme,
  onApplySongTheme,
  onOpenCustomStudio,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | 'Favorites' | ThemeCategory
  >('All');
  const [query, setQuery] = useState('');
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadFavoriteThemeIds()
  );
  const [previewTheme, setPreviewTheme] = useState<ThemePack | null>(null);
  const [previewVariantId, setPreviewVariantId] = useState<string>('');
  const [previewFrameVarId, setPreviewFrameVarId] = useState<string>('');
  const [previewBgVarId, setPreviewBgVarId] = useState<string>('');
  const [modalTab, setModalTab] = useState<ModalInspectTab>('layouts');

  // Frieren modal character style state
  const [animeCharId, setAnimeCharId] = useState('frieren');
  const [uploadKeyTarget, setUploadKeyTarget] = useState<string | null>(null);
  const swapUploadRef = useRef<HTMLInputElement>(null);

  const toggleFavorite = (id: string) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      saveFavoriteThemeIds(next);
      return next;
    });
  };

  const filteredThemes = useMemo(() => {
    if (selectedCategory === 'Songs') return [];
    const q = query.trim().toLowerCase();
    return THEMES.filter((theme) => {
      const catMatch =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Favorites'
            ? favoriteIds.includes(theme.id)
            : theme.category === selectedCategory;
      const queryMatch =
        !q ||
        theme.name.toLowerCase().includes(q) ||
        theme.subtitle.toLowerCase().includes(q) ||
        theme.description.toLowerCase().includes(q) ||
        theme.category.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [selectedCategory, query, favoriteIds]);

  const filteredSongs = useMemo(() => {
    if (selectedCategory !== 'Songs') return [];
    const q = query.trim().toLowerCase();
    return SONG_COLLECTIONS.filter(
      (s) =>
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.artistName.toLowerCase().includes(q) ||
        s.mood.toLowerCase().includes(q)
    );
  }, [selectedCategory, query]);

  const openPreview = (theme: ThemePack) => {
    setPreviewTheme(theme);
    setPreviewVariantId(theme.layouts[0]?.id || '');
    setPreviewFrameVarId(theme.frameVariants[0]?.id || '');
    setPreviewBgVarId(theme.backgroundVariants[0]?.id || '');
    setModalTab('layouts');
  };

  const themeStickers = useMemo(() => {
    if (!previewTheme) return [];
    return getStickersForTheme(previewTheme.id, previewTheme.themeStickerIds);
  }, [previewTheme]);

  const frierenCollection = useMemo(
    () => ANIME_COLLECTIONS.find((c) => c.id === 'frieren')!,
    []
  );

  const handleSwapPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadKeyTarget) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result) {
        onUpdateCustomAssetPhoto(uploadKeyTarget, result);
      }
      setUploadKeyTarget(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const modalTabs = useMemo(() => {
    if (!previewTheme) return [];
    const base: { id: ModalInspectTab; label: string }[] = [
      { id: 'layouts', label: 'Layouts' },
      { id: 'frames', label: 'Frames' },
      { id: 'backgrounds', label: 'Backgrounds' },
      { id: 'stickers', label: 'Assets' },
    ];
    if (previewTheme.f1TeamId) {
      base.push({ id: 'roster', label: 'Drivers' });
    }
    if (previewTheme.animeSeriesId === 'frieren') {
      base.push({ id: 'characters', label: 'Characters' });
    }
    if (previewTheme.songThemes && previewTheme.songThemes.length > 0) {
      base.push({ id: 'songs', label: `Songs (${previewTheme.songThemes.length})` });
    }
    return base;
  }, [previewTheme]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      <input
        ref={swapUploadRef}
        type="file"
        accept="image/*"
        onChange={handleSwapPhotoUpload}
        className="hidden"
      />

      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E1DB] pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
            Fan &amp; Studio Theme Gallery
          </h1>
          <p className="text-sm text-[#737373]">
            {THEMES.length} theme worlds &amp; {SONG_COLLECTIONS.length} dedicated song mini-themes with characters, cars, helmets, emblems &amp; swappable photo slots.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#737373] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Ferrari, Frieren, 24K Magic..."
            aria-label="Search themes"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white border border-[#E5E1DB] text-sm text-[#202020] placeholder:text-[#737373] focus:outline-none focus:border-[#202020]"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {THEME_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
              selectedCategory === cat
                ? 'bg-[#202020] text-white'
                : 'bg-white border border-[#E5E1DB] text-[#737373] hover:text-[#202020]'
            }`}
          >
            {cat === 'Favorites' && (
              <Heart
                className={`w-3.5 h-3.5 ${
                  selectedCategory === 'Favorites' ? 'fill-white' : ''
                }`}
              />
            )}
            {cat === 'Songs' && <Music className="w-3.5 h-3.5" />}
            {cat}
            {cat === 'Favorites' && favoriteIds.length > 0 && (
              <span className="opacity-75 tabular-nums">({favoriteIds.length})</span>
            )}
          </button>
        ))}
        <button
          type="button"
          onClick={onOpenCustomStudio}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF8F5] border border-dashed border-[#C4A574] text-xs font-semibold text-[#202020] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
        >
          <Layers className="w-3.5 h-3.5" />
          Blank Custom Studio
        </button>
      </div>

      {/* Song Mini-Themes View when "Songs" selected */}
      {selectedCategory === 'Songs' ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs text-[#737373]">
              Every song has its own curated palette, frame, atmospheric particles, stickers, and typography preset.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredSongs.map((song) => (
              <div
                key={song.id}
                className="rounded-2xl bg-white border border-[#E5E1DB] overflow-hidden flex flex-col hover:border-[#202020] transition-colors"
              >
                <div className="relative h-56 p-4 bg-[#FAF8F5] flex items-center justify-center border-b border-[#E5E1DB]">
                  <MiniSongPreview song={song} photos={photos} />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737373]">
                        {song.artistName}
                      </span>
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: song.accentColor }}
                      />
                    </div>
                    <h2 className="font-display text-base font-bold text-[#202020]">
                      {song.title}
                    </h2>
                    <p className="text-xs text-[#737373] line-clamp-2">{song.mood}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplySongTheme(song)}
                    style={{ backgroundColor: song.accentColor }}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl text-white text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Apply Song Theme
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : filteredThemes.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-[#E5E1DB] text-center space-y-2">
          <p className="font-display text-base font-semibold text-[#202020]">
            {selectedCategory === 'Favorites'
              ? 'No favorite themes saved yet'
              : `No themes match "${query}"`}
          </p>
          <p className="text-xs text-[#737373]">
            {selectedCategory === 'Favorites'
              ? 'Tap the heart icon on any theme card to pin your go-to booth styles here.'
              : 'Try clearing your search or choosing another category.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredThemes.map((theme) => {
            const isFav = favoriteIds.includes(theme.id);
            return (
              <div
                key={theme.id}
                className="rounded-2xl bg-white border border-[#E5E1DB] overflow-hidden flex flex-col hover:border-[#202020] transition-colors group"
              >
                {/* Visual Preview Stage */}
                <div className="relative h-64 p-4 bg-[#FAF8F5] flex items-center justify-center border-b border-[#E5E1DB]">
                  <MiniThemePreview
                    theme={theme}
                    photos={photos}
                    customAssetPhotos={customAssetPhotos}
                    f1Rosters={f1Rosters}
                  />
                  <button
                    type="button"
                    onClick={() => toggleFavorite(theme.id)}
                    aria-label={
                      isFav
                        ? `Remove ${theme.name} from favorites`
                        : `Favorite ${theme.name}`
                    }
                    className="absolute top-2.5 right-2.5 min-h-[40px] min-w-[40px] rounded-xl bg-white/90 backdrop-blur border border-[#E5E1DB] flex items-center justify-center text-[#202020] hover:bg-white transition-colors"
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFav ? 'fill-[#DC0000] text-[#DC0000]' : 'text-[#737373]'
                      }`}
                    />
                  </button>
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-lg font-bold text-[#202020] truncate">
                        {theme.name}
                      </h2>
                      <span
                        className="w-3 h-3 rounded-full shrink-0 border border-black/10"
                        style={{ backgroundColor: theme.accentColor }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-xs text-[#737373] line-clamp-2">
                      {theme.subtitle}
                    </p>
                    <div className="flex items-center justify-between text-[11px] text-[#737373] pt-1">
                      <span>
                        {theme.category}
                        {theme.songThemes
                          ? ` · ${theme.songThemes.length} songs`
                          : theme.animeSeriesId
                            ? ' · 6 characters'
                            : theme.f1TeamId
                              ? ' · Team roster'
                              : ` · ${theme.layouts.length} layouts`}
                      </span>
                      {theme.particles.enabled && (
                        <span className="inline-flex items-center gap-1 text-[#202020] font-medium">
                          <Sparkles className="w-3 h-3" style={{ color: theme.accentColor }} />
                          FX
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => openPreview(theme)}
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#F6F4F0] text-xs font-semibold text-[#202020] hover:bg-[#EAE6DF] transition-colors"
                    >
                      Explore
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onApplyTheme(theme, theme.layouts[0]?.id || '')
                      }
                      className="min-h-[44px] px-3 py-2 rounded-xl bg-[#202020] text-white text-xs font-semibold hover:bg-[#333333] transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Theme Detail Preview Modal */}
      {previewTheme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="preview-modal-title"
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div className="bg-white w-full sm:max-w-4xl rounded-t-3xl sm:rounded-2xl border border-[#E5E1DB] overflow-hidden max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-[#E5E1DB] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="preview-modal-title"
                  className="font-display text-xl font-bold text-[#202020] truncate"
                >
                  {previewTheme.name}
                </h2>
                <p className="text-xs text-[#737373] truncate">
                  {previewTheme.category} · {previewTheme.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleFavorite(previewTheme.id)}
                  aria-label="Toggle favorite theme"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center border border-[#E5E1DB] hover:bg-[#F6F4F0]"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      favoriteIds.includes(previewTheme.id)
                        ? 'fill-[#DC0000] text-[#DC0000]'
                        : 'text-[#737373]'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTheme(null)}
                  aria-label="Close theme preview"
                  className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#737373] hover:text-[#202020] hover:bg-[#F6F4F0]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
              {/* Live Interactive Theme Preview */}
              <div className="sm:col-span-5 h-72 sm:h-80 p-4 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] flex items-center justify-center">
                <MiniThemePreview
                  theme={previewTheme}
                  photos={photos}
                  variantId={previewVariantId}
                  frameVariantId={previewFrameVarId}
                  backgroundVariantId={previewBgVarId}
                  maxHeightClass="max-h-68"
                  customAssetPhotos={customAssetPhotos}
                  f1Rosters={f1Rosters}
                />
              </div>

              {/* Theme World Configuration Tabs */}
              <div className="sm:col-span-7 space-y-4">
                <p className="text-xs text-[#737373] leading-relaxed">
                  {previewTheme.description}
                </p>

                <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F6F4F0] overflow-x-auto no-scrollbar">
                  {modalTabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setModalTab(t.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-[11px] font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        modalTab === t.id
                          ? 'bg-white text-[#202020] shadow-sm'
                          : 'text-[#737373] hover:text-[#202020]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                {modalTab === 'layouts' && (
                  <div className="space-y-1.5">
                    {previewTheme.layouts.map((variant) => (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setPreviewVariantId(variant.id)}
                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                          previewVariantId === variant.id
                            ? 'bg-[#202020] text-white border-[#202020]'
                            : 'bg-white text-[#202020] border-[#E5E1DB] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <span>{variant.label}</span>
                        <span className="opacity-75 uppercase">
                          {variant.formatId === 'strip-2x6'
                            ? '2×6 in'
                            : variant.formatId.toUpperCase()}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {modalTab === 'frames' && (
                  <div className="space-y-1.5">
                    {previewTheme.frameVariants.map((fv) => (
                      <button
                        key={fv.id}
                        type="button"
                        onClick={() => setPreviewFrameVarId(fv.id)}
                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                          previewFrameVarId === fv.id
                            ? 'bg-[#202020] text-white border-[#202020]'
                            : 'bg-white text-[#202020] border-[#E5E1DB] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <span>{fv.label}</span>
                        <span
                          className="w-4 h-4 rounded-full border border-black/20"
                          style={{
                            backgroundColor:
                              fv.frame.borderColor || previewTheme.frame.borderColor,
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}

                {modalTab === 'backgrounds' && (
                  <div className="space-y-1.5">
                    {previewTheme.backgroundVariants.map((bv) => (
                      <button
                        key={bv.id}
                        type="button"
                        onClick={() => setPreviewBgVarId(bv.id)}
                        className={`w-full min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold flex items-center justify-between transition-colors ${
                          previewBgVarId === bv.id
                            ? 'bg-[#202020] text-white border-[#202020]'
                            : 'bg-white text-[#202020] border-[#E5E1DB] hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <span>{bv.label}</span>
                        <span className="text-[10px] opacity-75 uppercase">
                          {bv.background.patternId || bv.background.type || 'solid'}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {modalTab === 'stickers' && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
                    {themeStickers.map((stk) => {
                      const previewUrl = getStickerPreviewUrl(
                        stk,
                        customAssetPhotos,
                        undefined,
                        f1Rosters
                      );
                      return (
                        <div
                          key={stk.id}
                          className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] flex flex-col items-center gap-1"
                        >
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={stk.name}
                              className="w-10 h-10 object-contain rounded"
                            />
                          ) : (
                            <svg viewBox={stk.viewBox} className="w-8 h-8">
                              {stk.paths.map((p, idx) => (
                                <path
                                  key={idx}
                                  d={p.d}
                                  fill={
                                    p.fill === 'white'
                                      ? '#FFFFFF'
                                      : p.fill === 'current'
                                        ? stk.defaultColor
                                        : 'none'
                                  }
                                  stroke={p.stroke === 'current' ? stk.defaultColor : 'none'}
                                  strokeWidth={p.strokeWidth || 2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              ))}
                            </svg>
                          )}
                          <span className="text-[10px] text-[#737373] truncate w-full text-center">
                            {stk.name}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* F1 Editable Driver Roster + Photo Swap Tab */}
                {modalTab === 'roster' && previewTheme.f1TeamId && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs text-[#737373]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#202020]">
                        <Users className="w-3.5 h-3.5" />
                        Editable Team Drivers &amp; Car Slot
                      </span>
                      <span>Swap with your own photos</span>
                    </div>
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {f1Rosters
                        .filter((d) => d.teamId === previewTheme.f1TeamId)
                        .map((driver) => {
                          const def = getStickerById(driver.replaceableKey);
                          const previewUrl = def
                            ? getStickerPreviewUrl(def, customAssetPhotos, undefined, f1Rosters)
                            : null;
                          const hasCustom = Boolean(customAssetPhotos[driver.replaceableKey]);
                          return (
                            <div
                              key={driver.id}
                              className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] flex items-center gap-3"
                            >
                              {previewUrl && (
                                <img
                                  src={previewUrl}
                                  alt={driver.name}
                                  className="w-12 h-14 object-cover rounded-lg border border-black/10 shrink-0 bg-white"
                                />
                              )}
                              <div className="flex-1 min-w-0 grid grid-cols-3 gap-1.5">
                                <input
                                  type="text"
                                  value={driver.name}
                                  aria-label={`Driver name for ${driver.id}`}
                                  onChange={(e) =>
                                    onUpdateF1Rosters(
                                      f1Rosters.map((item) =>
                                        item.id === driver.id
                                          ? { ...item, name: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="col-span-2 min-h-[34px] px-2 rounded-lg bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020]"
                                />
                                <input
                                  type="text"
                                  value={driver.number}
                                  aria-label={`Driver number for ${driver.id}`}
                                  onChange={(e) =>
                                    onUpdateF1Rosters(
                                      f1Rosters.map((item) =>
                                        item.id === driver.id
                                          ? { ...item, number: e.target.value }
                                          : item
                                      )
                                    )
                                  }
                                  className="min-h-[34px] px-2 rounded-lg bg-white border border-[#E5E1DB] text-xs font-bold text-center tabular-nums text-[#202020]"
                                />
                              </div>
                              <div className="flex flex-col gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setUploadKeyTarget(driver.replaceableKey);
                                    swapUploadRef.current?.click();
                                  }}
                                  className="min-h-[32px] px-2.5 rounded-lg bg-[#202020] text-white text-[10px] font-semibold inline-flex items-center gap-1"
                                >
                                  <ImagePlus className="w-3 h-3" />
                                  Photo
                                </button>
                                {hasCustom && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onUpdateCustomAssetPhoto(driver.replaceableKey, null)
                                    }
                                    className="text-[10px] text-[#737373] hover:text-[#202020] inline-flex items-center justify-center gap-0.5"
                                  >
                                    <RotateCcw className="w-2.5 h-2.5" />
                                    Reset
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* Frieren Visual Character Gallery Tab */}
                {modalTab === 'characters' && previewTheme.animeSeriesId === 'frieren' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {frierenCollection.characters.map((char) => (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => setAnimeCharId(char.id)}
                          className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold shrink-0 ${
                            animeCharId === char.id
                              ? 'bg-[#202020] text-white'
                              : 'bg-[#FAF8F5] border border-[#E5E1DB] text-[#202020]'
                          }`}
                        >
                          {char.name}
                        </button>
                      ))}
                    </div>
                    {(() => {
                      const activeChar =
                        frierenCollection.characters.find((c) => c.id === animeCharId) ||
                        frierenCollection.characters[0];
                      return (
                        <div className="space-y-2">
                          <div className="text-[11px] text-[#737373]">
                            <strong className="text-[#202020]">{activeChar.name}</strong> ·{' '}
                            {activeChar.role} · Signature item: {activeChar.weaponName}
                          </div>
                          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                            {activeChar.variations.map((v) => {
                              const def = getStickerById(v.stickerId);
                              const url = def ? getStickerPreviewUrl(def) : null;
                              return (
                                <div
                                  key={v.id}
                                  className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] flex flex-col items-center gap-1"
                                >
                                  {url && (
                                    <img
                                      src={url}
                                      alt={`${activeChar.name} ${v.label}`}
                                      className="w-12 h-12 object-contain"
                                    />
                                  )}
                                  <span className="text-[10px] font-semibold text-[#202020]">
                                    {v.label}
                                  </span>
                                  <span className="text-[9px] uppercase text-[#737373]">
                                    {v.style}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Music Song Mini-Themes Tab */}
                {modalTab === 'songs' && previewTheme.songThemes && (
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {previewTheme.songThemes.map((song) => (
                      <div
                        key={song.id}
                        className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-4 h-4 rounded-full shrink-0 border border-black/10"
                            style={{ backgroundColor: song.accentColor }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#202020] truncate">
                              {song.title}
                            </div>
                            <div className="text-[11px] text-[#737373] truncate">
                              {song.mood}
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPreviewTheme(null);
                            onApplySongTheme(song);
                          }}
                          style={{ backgroundColor: song.accentColor }}
                          className="min-h-[36px] px-3 rounded-lg text-white text-xs font-semibold shrink-0"
                        >
                          Use Song
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="text-[11px] text-[#737373] flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-[#E5E1DB]">
                  <span>Filter: {previewTheme.filter}</span>
                  <span>Font: {previewTheme.fontFamily}</span>
                  <span>
                    Particles:{' '}
                    {previewTheme.particles.enabled
                      ? previewTheme.particles.preset
                      : 'None'}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-4 border-t border-[#E5E1DB] flex items-center justify-end gap-3 bg-[#FAF8F5]">
              <button
                type="button"
                onClick={() => setPreviewTheme(null)}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020]"
              >
                Return to Gallery
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = previewTheme;
                  const varId = previewVariantId;
                  const fId = previewFrameVarId;
                  const bId = previewBgVarId;
                  setPreviewTheme(null);
                  onApplyTheme(chosen, varId, fId, bId);
                }}
                style={{ backgroundColor: previewTheme.accentColor }}
                className="min-h-[44px] px-5 py-2 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                Apply Theme
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
