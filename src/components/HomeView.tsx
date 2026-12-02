import React from 'react';
import {
  ArrowRight,
  Camera,
  Film,
  Layers,
  Palette,
  Settings,
  Trash2,
  Video,
} from 'lucide-react';
import { HERO_SHOWCASE_IMAGE, THEMES } from '../data/themes';
import { RouteId, SavedCreation, ThemePack } from '../types/snapspace';

interface HomeViewProps {
  onNavigate: (route: RouteId) => void;
  onSelectTheme: (theme: ThemePack) => void;
  creations: SavedCreation[];
  onLoadCreation: (creation: SavedCreation) => void;
  onDeleteCreation: (id: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onNavigate,
  onSelectTheme,
  creations,
  onLoadCreation,
  onDeleteCreation,
}) => {
  const featuredThemes = [
    THEMES.find((t) => t.id === 'f1-ferrari')!,
    THEMES.find((t) => t.id === 'anime-frieren')!,
    THEMES.find((t) => t.id === 'music-lany')!,
    THEMES.find((t) => t.id === 'basic-film-roll')!,
  ].filter(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-6 md:pt-12 pb-24 md:pb-16 space-y-12 md:space-y-16">
      {/* Editorial Split Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between py-2 space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#737373]">
              Personal Digital Photobooth · Local &amp; Print-Ready
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#202020] leading-[1.05]"
              style={{ textWrap: 'balance' }}
            >
              Your personal photo playground.
            </h1>
            <p className="text-base md:text-lg text-[#737373] max-w-xl leading-relaxed">
              Capture posed strips or short motion clips straight from your phone or desktop, style them with editorial templates, and export crisp 300 DPI files ready for print.
            </p>
          </div>

          {/* Primary CTA + Secondary Entry */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('classic-booth')}
                className="min-h-[48px] px-6 py-3 rounded-xl bg-[#202020] text-white text-sm font-semibold inline-flex items-center gap-2.5 hover:bg-[#333333] active:scale-[0.99] transition-all"
              >
                <Camera className="w-4 h-4" />
                Start Photobooth
              </button>
              <button
                type="button"
                onClick={() => onNavigate('themes')}
                className="min-h-[48px] px-5 py-3 rounded-xl bg-white border border-[#E5E1DB] text-[#202020] text-sm font-semibold inline-flex items-center gap-2 hover:bg-[#FAF8F5] transition-colors"
              >
                Browse Themes
                <ArrowRight className="w-4 h-4 text-[#737373]" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#737373]">
              <span>2×6 Strips &amp; 4R Prints</span>
              <span aria-hidden="true">·</span>
              <span>300 DPI PDF / PNG / JPEG</span>
              <span aria-hidden="true">·</span>
              <span>Private in Your Browser</span>
            </div>
          </div>
        </div>

        {/* Hero Visual */}
        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full min-h-[280px] rounded-2xl overflow-hidden bg-[#EAE6DF] border border-[#E5E1DB]">
            <img
              src={HERO_SHOWCASE_IMAGE}
              alt="Printed SNAPSPACE photo strips and 4R studio cards on a warm linen desk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Core Modes Grid */}
      <section aria-labelledby="modes-heading" className="space-y-5">
        <div className="flex items-end justify-between border-b border-[#E5E1DB] pb-3">
          <div>
            <h2 id="modes-heading" className="font-display text-xl md:text-2xl font-bold text-[#202020]">
              Capture &amp; Create
            </h2>
            <p className="text-sm text-[#737373]">
              Choose a booth mode or jump directly into layout design.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('classic-booth')}
            className="text-left p-5 rounded-2xl bg-white border border-[#E5E1DB] hover:border-[#C4A574] transition-colors flex flex-col justify-between gap-6 min-h-[164px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F6F4F0] flex items-center justify-center text-[#202020]">
              <Camera className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#202020]">
                Classic Booth
              </h3>
              <p className="text-xs text-[#737373] leading-relaxed">
                Timed 1, 2, 3, 4, or 6-pose camera sessions with individual retake &amp; gallery upload.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('live-booth')}
            className="text-left p-5 rounded-2xl bg-white border border-[#E5E1DB] hover:border-[#C4A574] transition-colors flex flex-col justify-between gap-6 min-h-[164px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F6F4F0] flex items-center justify-center text-[#202020]">
              <Video className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#202020]">
                Live Booth
              </h3>
              <p className="text-xs text-[#737373] leading-relaxed">
                Capture 2–5s motion clips, pick your cover frame, and export video or animated GIF.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('themes')}
            className="text-left p-5 rounded-2xl bg-white border border-[#E5E1DB] hover:border-[#C4A574] transition-colors flex flex-col justify-between gap-6 min-h-[164px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F6F4F0] flex items-center justify-center text-[#202020]">
              <Palette className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#202020]">
                Theme Gallery
              </h3>
              <p className="text-xs text-[#737373] leading-relaxed">
                Formula 1, Frieren, Music icons, Film Roll, Polaroid, and Editorial templates.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('custom-studio')}
            className="text-left p-5 rounded-2xl bg-white border border-[#E5E1DB] hover:border-[#C4A574] transition-colors flex flex-col justify-between gap-6 min-h-[164px]"
          >
            <div className="w-10 h-10 rounded-xl bg-[#F6F4F0] flex items-center justify-center text-[#202020]">
              <Layers className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-base font-bold text-[#202020]">
                Custom Studio
              </h3>
              <p className="text-xs text-[#737373] leading-relaxed">
                Blank canvas builder with freeform draggable slots, stickers, typography, and print sheets.
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Featured Theme Collections */}
      <section aria-labelledby="featured-themes-heading" className="space-y-5">
        <div className="flex items-center justify-between border-b border-[#E5E1DB] pb-3">
          <div>
            <h2 id="featured-themes-heading" className="font-display text-xl md:text-2xl font-bold text-[#202020]">
              Curated Theme Worlds
            </h2>
            <p className="text-sm text-[#737373]">
              Distinct frames, textures, particles, and stickers—tap any pack to launch into the studio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('themes')}
            className="min-h-[44px] px-3 text-sm font-semibold text-[#202020] hover:underline whitespace-nowrap"
          >
            View All ({THEMES.length})
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredThemes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme)}
              className="group text-left rounded-2xl overflow-hidden bg-white border border-[#E5E1DB] hover:border-[#202020] transition-all shadow-xs"
            >
              <div
                className="h-36 sm:h-40 p-4 flex flex-col justify-between relative overflow-hidden"
                style={{
                  backgroundColor: theme.previewBg,
                  color: theme.previewText,
                  backgroundImage:
                    theme.background.type === 'gradient'
                      ? `linear-gradient(${theme.background.gradientAngle}deg, ${theme.background.gradientFrom}, ${theme.background.gradientTo})`
                      : undefined,
                }}
              >
                {theme.background.patternId === 'carbon-fiber' && (
                  <div
                    className="absolute inset-0 pointer-events-none opacity-60"
                    style={{
                      backgroundImage: `linear-gradient(45deg, rgba(255,255,255,0.06) 25%, transparent 25%, transparent 75%, ${theme.accentColor}28 75%)`,
                      backgroundSize: '8px 8px',
                    }}
                  />
                )}
                <div className="relative z-10 flex items-center justify-between">
                  <span className="text-[11px] font-medium opacity-80">
                    {theme.category}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: theme.accentColor }}
                  />
                </div>
                <div className="relative z-10">
                  <div
                    className="text-xl sm:text-2xl font-bold tracking-tight leading-none"
                    style={{ fontFamily: `"${theme.fontFamily}", sans-serif` }}
                  >
                    {theme.name}
                  </div>
                  <div
                    className="mt-2.5 h-1 w-10 rounded-full group-hover:w-16 transition-all"
                    style={{ backgroundColor: theme.accentColor }}
                  />
                </div>
              </div>
              <div className="p-4 space-y-1">
                <p className="text-xs text-[#737373] truncate">{theme.subtitle}</p>
                <p className="text-xs font-medium text-[#202020]">
                  {theme.layouts.length} layouts · {theme.themeStickerIds.length} stickers
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recent Local Creations (only shown when locally available) */}
      {creations.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#E5E1DB] pb-3">
            <div>
              <h2 id="recent-heading" className="font-display text-xl md:text-2xl font-bold text-[#202020]">
                Recent Creations
              </h2>
              <p className="text-sm text-[#737373]">
                Saved privately on this device.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('print-sheet')}
              className="min-h-[44px] px-3 text-sm font-semibold text-[#202020] hover:underline inline-flex items-center gap-1.5"
            >
              <Film className="w-4 h-4" />
              Print Sheet
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {creations.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl bg-white border border-[#E5E1DB] overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onLoadCreation(c)}
                  className="aspect-[3/4] bg-[#FAF8F5] p-3 flex items-center justify-center overflow-hidden hover:opacity-95 transition-opacity"
                >
                  <img
                    src={c.thumbnailDataUrl}
                    alt={c.title}
                    className="max-h-full max-w-full object-contain shadow-sm"
                  />
                </button>
                <div className="p-3 flex items-center justify-between gap-2 border-t border-[#E5E1DB]">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#202020] truncate">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-[#737373] tabular-nums">
                      {c.formatLabel}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCreation(c.id)}
                    aria-label={`Delete '${c.title}'`}
                    className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-[#737373] hover:text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Quiet Utility Strip */}
      <section className="pt-4 border-t border-[#E5E1DB] flex flex-wrap items-center justify-between gap-4 text-xs text-[#737373]">
        <div className="flex flex-wrap items-center gap-3">
          <span>SNAPSPACE Personal Photobooth</span>
          <span aria-hidden="true">·</span>
          <span>Zero cloud uploads</span>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('settings')}
          className="inline-flex items-center gap-1.5 font-medium text-[#202020] hover:underline min-h-[44px]"
        >
          <Settings className="w-3.5 h-3.5" />
          Camera &amp; Storage Settings
        </button>
      </section>
    </div>
  );
};
