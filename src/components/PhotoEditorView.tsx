import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Frame,
  ImagePlus,
  Layers,
  Lock,
  Palette,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Search,
  Sliders,
  Sparkles,
  Sticker,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Wand2,
} from 'lucide-react';
import { ANIME_COLLECTIONS, SONG_COLLECTIONS } from '../data/fanCollections';
import {
  STICKERS,
  STICKER_CATEGORIES,
  getStickerById,
  getStickerPreviewUrl,
  getStickersForTheme,
} from '../data/stickers';
import { getThemeById } from '../data/themes';
import {
  BackgroundPatternId,
  DecorationKind,
  F1DriverProfile,
  FilmFrameStyle,
  FilterPresetId,
  FontChoice,
  ParticlePresetId,
  PhotoAdjustments,
  PhotoAsset,
  PrintPresetId,
  ProjectDocument,
  SongMiniTheme,
  StickerCategory,
} from '../types/snapspace';
import { renderProjectToCanvas } from '../utils/canvasRenderer';
import { PARTICLE_PRESETS, getDefaultParticleConfig } from '../utils/particles';
import {
  PRINT_PRESETS,
  computePrintPixelDimensions,
  generateLayoutSlots,
  getDefaultAdjustments,
} from '../utils/printMath';
import { uid } from '../utils/projectFactory';
import { InteractiveCanvas, SelectionTarget } from './InteractiveCanvas';

type EditorTabId =
  | 'layout'
  | 'photos'
  | 'frames'
  | 'stickers'
  | 'particles'
  | 'filters'
  | 'background'
  | 'text'
  | 'adjustments';

interface PhotoEditorViewProps {
  project: ProjectDocument;
  photos: PhotoAsset[];
  f1Rosters: F1DriverProfile[];
  customAssetPhotos: Record<string, string>;
  canUndo: boolean;
  canRedo: boolean;
  onUpdateProject: (next: ProjectDocument, recordHistory?: boolean) => void;
  onUpdateF1Rosters: (rosters: F1DriverProfile[]) => void;
  onUpdateCustomAssetPhoto: (key: string, dataUrl: string | null) => void;
  onApplySongTheme: (song: SongMiniTheme) => void;
  onUndo: () => void;
  onRedo: () => void;
  onResetProject: () => void;
  onAddPhotos: (newPhotos: PhotoAsset[]) => void;
  onSaveCreation: (thumbnailDataUrl: string) => Promise<void>;
  onGoToExport: () => void;
  onSwitchToThemes: () => void;
}

const FILTER_OPTIONS: { id: FilterPresetId; label: string }[] = [
  { id: 'original', label: 'Original' },
  { id: 'bw', label: 'B&W' },
  { id: 'vintage', label: 'Vintage' },
  { id: 'film', label: 'Film' },
  { id: 'warm', label: 'Warm' },
  { id: 'cool', label: 'Cool' },
  { id: 'soft', label: 'Soft' },
  { id: 'fade', label: 'Fade' },
  { id: 'retro', label: 'Retro' },
  { id: 'grain', label: 'Grain' },
  { id: 'cinematic', label: 'Cinematic' },
];

const FONT_OPTIONS: FontChoice[] = [
  'Plus Jakarta Sans',
  'Bricolage Grotesque',
  'Cormorant Garamond',
  'Playfair Display',
  'Barlow Condensed',
  'Oswald',
  'JetBrains Mono',
];

const TEXT_PRESETS: { label: string; text: string; font: FontChoice }[] = [
  {
    label: 'Date',
    text: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    font: 'JetBrains Mono',
  },
  { label: 'Location', text: 'STUDIO · SEOUL', font: 'Plus Jakarta Sans' },
  { label: 'Names', text: 'Alex & Maya', font: 'Cormorant Garamond' },
  { label: 'Caption', text: 'keep this moment', font: 'Playfair Display' },
  { label: 'Signature', text: '— snapspace', font: 'Cormorant Garamond' },
];

const FRAME_STYLES: { id: FilmFrameStyle; label: string }[] = [
  { id: 'none', label: 'Clean' },
  { id: 'polaroid', label: 'Polaroid' },
  { id: 'minimal-double', label: 'Double' },
  { id: 'film-35mm', label: '35mm' },
  { id: 'racing-stripe', label: 'Racing' },
  { id: 'carbon-bezel', label: 'Carbon' },
  { id: 'storybook-arch', label: 'Storybook' },
  { id: 'neon-glow', label: 'Neon' },
  { id: 'disco-gold', label: '24K Gold' },
  { id: 'torn-paper', label: 'Scrapbook' },
];

const PATTERN_OPTIONS: { id: BackgroundPatternId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'carbon-fiber', label: 'Carbon' },
  { id: 'grid', label: 'Grid' },
  { id: 'dots', label: 'Dots' },
  { id: 'checker', label: 'Checker' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'stars', label: 'Stars' },
  { id: 'paper-grain', label: 'Paper' },
  { id: 'sunburst', label: 'Sunburst' },
  { id: 'botanical', label: 'Botanical' },
  { id: 'film-holes', label: 'Film' },
];

const DECORATION_TYPES: { kind: DecorationKind; label: string }[] = [
  { kind: 'speed-lines', label: 'Speed Lines' },
  { kind: 'racing-grid', label: 'Checkered Grid' },
  { kind: 'frieren-floral', label: 'Storybook Corners' },
  { kind: 'star-constellation', label: 'Star Motifs' },
  { kind: 'film-sprockets', label: '35mm Sprockets' },
  { kind: 'disco-spark', label: 'Funk Spark' },
  { kind: 'tape-corners', label: 'Washi Tape' },
  { kind: 'number-badge', label: 'Race Number' },
  { kind: 'date-stamp', label: 'Quartz Stamp' },
  { kind: 'light-leak-warm', label: 'Warm Light Leak' },
  { kind: 'neon-frame-glow', label: 'Neon Frame Glow' },
];

export const PhotoEditorView: React.FC<PhotoEditorViewProps> = ({
  project,
  photos,
  f1Rosters,
  customAssetPhotos,
  canUndo,
  canRedo,
  onUpdateProject,
  onUpdateF1Rosters,
  onUpdateCustomAssetPhoto,
  onApplySongTheme,
  onUndo,
  onRedo,
  onResetProject,
  onAddPhotos,
  onSaveCreation,
  onGoToExport,
  onSwitchToThemes,
}) => {
  const [activeTab, setActiveTab] = useState<EditorTabId>('layout');
  const [selection, setSelection] = useState<SelectionTarget>(
    project.slots[0] ? { kind: 'slot', id: project.slots[0].id } : null
  );
  const [stickerCat, setStickerCat] = useState<StickerCategory>(
    project.themeId ? 'Theme Stickers' : 'Hearts'
  );
  const [stickerSearch, setStickerSearch] = useState('');
  const [frierenCharId, setFrierenCharId] = useState('frieren');
  const [swapAssetKey, setSwapAssetKey] = useState<string | null>(null);
  const [panelCollapsedMobile, setPanelCollapsedMobile] = useState(false);
  const [savingNotice, setSavingNotice] = useState<string | null>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const bgUploadRef = useRef<HTMLInputElement>(null);
  const assetSwapRef = useRef<HTMLInputElement>(null);
  const stickerCustomImgRef = useRef<HTMLInputElement>(null);

  const activeTheme = useMemo(
    () => getThemeById(project.themeId),
    [project.themeId]
  );

  const activeSong = useMemo(
    () => (project.songId ? SONG_COLLECTIONS.find((s) => s.id === project.songId) : undefined),
    [project.songId]
  );

  const frierenCollection = useMemo(
    () => ANIME_COLLECTIONS.find((c) => c.id === 'frieren')!,
    []
  );

  // Auto-select "Theme Stickers" whenever a theme becomes active
  useEffect(() => {
    if (project.themeId) {
      setStickerCat('Theme Stickers');
    }
  }, [project.themeId]);

  const displayedStickers = useMemo(() => {
    const q = stickerSearch.trim().toLowerCase();
    if (q) {
      return STICKERS.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q)
      );
    }
    if (stickerCat === 'Theme Stickers') {
      if (activeSong) {
        const songIds = new Set(activeSong.stickerIds);
        const songMatched = STICKERS.filter((s) => songIds.has(s.id));
        const themeMatched = getStickersForTheme(project.themeId, activeTheme?.themeStickerIds);
        const merged = [...songMatched];
        for (const item of themeMatched) {
          if (!merged.some((m) => m.id === item.id)) merged.push(item);
        }
        return merged;
      }
      return getStickersForTheme(project.themeId, activeTheme?.themeStickerIds);
    }
    return STICKERS.filter((s) => s.category === stickerCat);
  }, [stickerSearch, stickerCat, project.themeId, activeTheme?.themeStickerIds, activeSong]);

  const selectedSlot =
    selection?.kind === 'slot'
      ? project.slots.find((s) => s.id === selection.id)
      : undefined;
  const selectedText =
    selection?.kind === 'text'
      ? project.texts.find((t) => t.id === selection.id)
      : undefined;
  const selectedSticker =
    selection?.kind === 'sticker'
      ? project.stickers.find((s) => s.id === selection.id)
      : undefined;

  const updateSlot = (
    slotId: string,
    patch: Partial<ProjectDocument['slots'][number]>
  ) => {
    onUpdateProject({
      ...project,
      slots: project.slots.map((s) => (s.id === slotId ? { ...s, ...patch } : s)),
      updatedAt: Date.now(),
    });
  };

  const updateText = (
    textId: string,
    patch: Partial<ProjectDocument['texts'][number]>
  ) => {
    onUpdateProject({
      ...project,
      texts: project.texts.map((t) => (t.id === textId ? { ...t, ...patch } : t)),
      updatedAt: Date.now(),
    });
  };

  const updateSticker = (
    stickerId: string,
    patch: Partial<ProjectDocument['stickers'][number]>
  ) => {
    onUpdateProject({
      ...project,
      stickers: project.stickers.map((s) =>
        s.id === stickerId ? { ...s, ...patch } : s
      ),
      updatedAt: Date.now(),
    });
  };

  const handleLayoutSlotCount = (count: number) => {
    const existingIds = project.slots.map((s) => s.photoId);
    const pool = photos.map((p) => p.id);
    const assigned = Array.from({ length: count }).map(
      (_, idx) => existingIds[idx] || pool[idx % Math.max(1, pool.length)] || null
    );
    const slots = generateLayoutSlots(
      count,
      project.format.id,
      project.frame.padding,
      project.frame.spacing,
      assigned
    );
    onUpdateProject({ ...project, slots, updatedAt: Date.now() });
    setSelection(slots[0] ? { kind: 'slot', id: slots[0].id } : null);
  };

  const handleFormatPresetChange = (presetId: Exclude<PrintPresetId, 'custom'>) => {
    const preset = PRINT_PRESETS[presetId];
    const existingIds = project.slots.map((s) => s.photoId);
    const slots = project.isCustomStudio
      ? project.slots
      : generateLayoutSlots(
          project.slots.length || 4,
          presetId,
          project.frame.padding,
          project.frame.spacing,
          existingIds
        );
    onUpdateProject({
      ...project,
      format: { ...preset, dpi: project.format.dpi },
      slots,
      updatedAt: Date.now(),
    });
  };

  const handleAddCustomSlot = () => {
    const idx = project.slots.length;
    const newSlot = {
      id: uid('slot'),
      x: 12 + (idx % 3) * 10,
      y: 12 + (idx % 3) * 10,
      w: 42,
      h: 32,
      rotation: 0,
      borderRadius: 4,
      photoId: photos[idx % Math.max(1, photos.length)]?.id || null,
      panX: 0,
      panY: 36,
      zoom: 1,
      photoRotation: 0,
    };
    onUpdateProject({
      ...project,
      isCustomStudio: true,
      slots: [...project.slots, newSlot],
      updatedAt: Date.now(),
    });
    setSelection({ kind: 'slot', id: newSlot.id });
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const added: PhotoAsset[] = [];
    for (const f of files) {
      if (!f.type.startsWith('image/')) continue;
      const dataUrl = await new Promise<string>((res) => {
        const reader = new FileReader();
        reader.onload = () => res(String(reader.result || ''));
        reader.readAsDataURL(f);
      });
      if (!dataUrl) continue;
      added.push({
        id: uid('upl'),
        dataUrl,
        width: 1000,
        height: 1300,
        source: 'upload',
        createdAt: Date.now(),
        label: f.name,
      });
    }
    if (added.length > 0) {
      onAddPhotos(added);
      if (selectedSlot) {
        updateSlot(selectedSlot.id, { photoId: added[0].id });
      }
    }
    e.target.value = '';
  };

  const handleUploadBackgroundImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onUpdateProject({
        ...project,
        background: {
          ...project.background,
          type: 'image',
          imageDataUrl: String(reader.result || ''),
        },
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSwapAssetPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !swapAssetKey) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result) {
        onUpdateCustomAssetPhoto(swapAssetKey, result);
      }
      setSwapAssetKey(null);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleStickerCustomPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedSticker) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      if (result) {
        updateSticker(selectedSticker.id, { customImageDataUrl: result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveLocally = async () => {
    try {
      const { canvas } = await renderProjectToCanvas(project, photos, {
        maxPreviewDimension: 640,
        customAssetPhotos,
        f1Rosters,
      });
      const thumb = canvas.toDataURL('image/jpeg', 0.85);
      await onSaveCreation(thumb);
      setSavingNotice('Saved locally');
      setTimeout(() => setSavingNotice(null), 2200);
    } catch {
      setSavingNotice('Save failed');
      setTimeout(() => setSavingNotice(null), 2200);
    }
  };

  const dims = computePrintPixelDimensions(project.format);

  // Ordered 9 tabs matching creative studio workflow
  const tabs: { id: EditorTabId; label: string; icon: React.ReactNode }[] = [
    { id: 'layout', label: 'Layout', icon: <Layers className="w-4 h-4" /> },
    { id: 'photos', label: 'Photos', icon: <ImagePlus className="w-4 h-4" /> },
    { id: 'frames', label: 'Frames', icon: <Frame className="w-4 h-4" /> },
    { id: 'stickers', label: 'Stickers', icon: <Sticker className="w-4 h-4" /> },
    { id: 'particles', label: 'Particles', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'filters', label: 'Filters', icon: <Wand2 className="w-4 h-4" /> },
    { id: 'background', label: 'Background', icon: <Palette className="w-4 h-4" /> },
    { id: 'text', label: 'Text', icon: <Type className="w-4 h-4" /> },
    { id: 'adjustments', label: 'Adjustments', icon: <Sliders className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-3 md:pt-5 pb-24 md:pb-12 space-y-4">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#E5E1DB] pb-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: project.accentColor || '#C4A574' }}
              aria-hidden="true"
            />
            <h1 className="font-display text-lg md:text-2xl font-bold text-[#202020] truncate">
              {project.isCustomStudio ? 'Custom Studio' : project.name}
            </h1>
          </div>
          <p className="text-xs text-[#737373] tabular-nums">
            {project.format.shortLabel} · {dims.widthPx}×{dims.heightPx} px @{' '}
            {project.format.dpi} DPI
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#E5E1DB] flex items-center justify-center text-[#202020] disabled:opacity-35"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo"
            className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#E5E1DB] flex items-center justify-center text-[#202020] disabled:opacity-35"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onResetProject}
            aria-label="Reset layout"
            className="min-h-[42px] px-3 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] inline-flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
          <button
            type="button"
            onClick={handleSaveLocally}
            className="min-h-[42px] px-3 sm:px-3.5 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] inline-flex items-center gap-1.5"
          >
            <Bookmark className="w-3.5 h-3.5" />
            {savingNotice || 'Save'}
          </button>
          <button
            type="button"
            onClick={onGoToExport}
            style={{ backgroundColor: project.accentColor || '#202020' }}
            className="min-h-[42px] px-4 rounded-xl text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </div>

      {/* Main Split: Interactive Canvas + Organized 9-Tab Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left/Top: Interactive Canvas Stage */}
        <div className="lg:col-span-6 xl:col-span-7 rounded-2xl bg-[#EAE6DF]/65 border border-[#E5E1DB] p-3 sm:p-5 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[380px]">
          <InteractiveCanvas
            project={project}
            photos={photos}
            selection={selection}
            compactMobile={!panelCollapsedMobile}
            customAssetPhotos={customAssetPhotos}
            f1Rosters={f1Rosters}
            onSelect={(target) => {
              setSelection(target);
              if (target?.kind === 'text') {
                setActiveTab('text');
                setPanelCollapsedMobile(false);
              }
              if (target?.kind === 'sticker') {
                setActiveTab('stickers');
                setPanelCollapsedMobile(false);
              }
            }}
            onUpdateSlot={updateSlot}
            onUpdateText={updateText}
            onUpdateSticker={updateSticker}
            onRequestPhotoPicker={(slotId) => {
              setSelection({ kind: 'slot', id: slotId });
              setActiveTab('photos');
              setPanelCollapsedMobile(false);
            }}
          />
          <div className="mt-2 w-full flex items-center justify-between gap-2 px-1">
            <p className="text-[11px] text-[#737373]">
              {project.isCustomStudio
                ? 'Drag slots, text, or stickers · Corner handle resizes'
                : 'Tap items to edit · Drag inside slots to pan'}
            </p>
            <button
              type="button"
              onClick={() => setPanelCollapsedMobile((v) => !v)}
              className="lg:hidden min-h-[34px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-[11px] font-semibold text-[#202020] inline-flex items-center gap-1 shrink-0"
            >
              {panelCollapsedMobile ? (
                <>
                  Show Tools <ChevronUp className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Expand Canvas <ChevronDown className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right/Bottom: Organized 9-Tab Toolbar */}
        <div className="lg:col-span-6 xl:col-span-5 rounded-2xl bg-white border border-[#E5E1DB] overflow-hidden shadow-xs">
          {/* Tool Category Tabs */}
          <div className="flex items-center gap-1 p-2 border-b border-[#E5E1DB] overflow-x-auto sm:flex-wrap no-scrollbar bg-[#FAF8F5]">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setPanelCollapsedMobile(false);
                  }}
                  style={
                    active
                      ? { backgroundColor: project.accentColor || '#202020', color: '#FFFFFF' }
                      : undefined
                  }
                  className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-colors ${
                    active ? '' : 'text-[#737373] hover:text-[#202020]'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Active Panel Content */}
          {!panelCollapsedMobile && (
            <div className="p-4 sm:p-5 space-y-4 max-h-[460px] sm:max-h-[540px] overflow-y-auto">
              {/* 1. LAYOUT */}
              {activeTab === 'layout' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#202020]">
                      Studio Mode
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject({ ...project, isCustomStudio: !project.isCustomStudio })
                        }
                        className="min-h-[38px] px-3 rounded-lg bg-[#F6F4F0] text-xs font-semibold text-[#202020]"
                      >
                        {project.isCustomStudio ? 'Freeform Active' : 'Freeform Mode'}
                      </button>
                      <button
                        type="button"
                        onClick={onSwitchToThemes}
                        className="min-h-[38px] px-3 rounded-lg border border-[#E5E1DB] text-xs font-semibold text-[#202020]"
                      >
                        Switch Theme
                      </button>
                    </div>
                  </div>

                  {/* Song Mini-Themes Switcher when a Music Artist Theme is active */}
                  {activeTheme?.songThemes && activeTheme.songThemes.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#202020]">
                        <span>{activeTheme.name} Song Mini-Themes</span>
                        {activeSong && (
                          <span className="text-[11px] text-[#737373]">
                            Active: {activeSong.title}
                          </span>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-1.5">
                        {activeTheme.songThemes.map((song) => {
                          const isCurrentSong = project.songId === song.id;
                          return (
                            <button
                              key={song.id}
                              type="button"
                              onClick={() => onApplySongTheme(song)}
                              className={`min-h-[38px] px-2.5 py-1.5 rounded-lg border text-left text-xs font-semibold flex items-center gap-2 transition-colors ${
                                isCurrentSong
                                  ? 'bg-[#202020] text-white border-[#202020]'
                                  : 'bg-white text-[#202020] border-[#E5E1DB] hover:border-[#202020]'
                              }`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: song.accentColor }}
                              />
                              <span className="truncate">{song.title}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#737373]">
                      Print Size Preset
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        ['strip-2x6', '3r', '4r', '5r', 'square-4x4', 'a4'] as const
                      ).map((pid) => (
                        <button
                          key={pid}
                          type="button"
                          onClick={() => handleFormatPresetChange(pid)}
                          className={`min-h-[40px] px-2 rounded-xl border text-xs font-semibold transition-colors ${
                            project.format.id === pid
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          {PRINT_PRESETS[pid].shortLabel}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-[#737373]">
                      Photo Grid Count
                    </span>
                    <div className="grid grid-cols-6 gap-1.5">
                      {[1, 2, 3, 4, 6, 8].map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          onClick={() => handleLayoutSlotCount(cnt)}
                          className={`min-h-[40px] rounded-xl border text-xs font-semibold tabular-nums ${
                            project.slots.length === cnt
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          {cnt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E5E1DB] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#202020]">
                        Slot Controls ({project.slots.length})
                      </span>
                      <button
                        type="button"
                        onClick={handleAddCustomSlot}
                        className="min-h-[38px] px-3 rounded-lg bg-[#202020] text-white text-xs font-semibold inline-flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Slot
                      </button>
                    </div>

                    {selectedSlot && (
                      <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span>Selected Slot</span>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateProject({
                                ...project,
                                slots: project.slots.filter((s) => s.id !== selectedSlot.id),
                              });
                              setSelection(null);
                            }}
                            className="text-red-600 inline-flex items-center gap-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Remove
                          </button>
                        </div>
                        <label className="block space-y-1 text-xs text-[#737373]">
                          <span>Slot Rotation ({selectedSlot.rotation}°)</span>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            value={selectedSlot.rotation}
                            onChange={(e) =>
                              updateSlot(selectedSlot.id, {
                                rotation: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        {project.isCustomStudio && (
                          <div className="grid grid-cols-2 gap-2">
                            <label className="block space-y-1 text-xs text-[#737373]">
                              <span>Width ({Math.round(selectedSlot.w)}%)</span>
                              <input
                                type="range"
                                min={15}
                                max={92}
                                value={selectedSlot.w}
                                onChange={(e) =>
                                  updateSlot(selectedSlot.id, {
                                    w: Number(e.target.value),
                                  })
                                }
                                className="w-full accent-[#202020]"
                              />
                            </label>
                            <label className="block space-y-1 text-xs text-[#737373]">
                              <span>Height ({Math.round(selectedSlot.h)}%)</span>
                              <input
                                type="range"
                                min={15}
                                max={92}
                                value={selectedSlot.h}
                                onChange={(e) =>
                                  updateSlot(selectedSlot.id, {
                                    h: Number(e.target.value),
                                  })
                                }
                                className="w-full accent-[#202020]"
                              />
                            </label>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* 2. PHOTOS */}
              {activeTab === 'photos' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#202020]">
                      Assign Photo to Selected Slot
                    </span>
                    <input
                      ref={uploadRef}
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleUploadPhotos}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => uploadRef.current?.click()}
                      className="min-h-[38px] px-3 rounded-lg bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020]"
                    >
                      + Upload Photos
                    </button>
                  </div>

                  {/* Slot Selector */}
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {project.slots.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSelection({ kind: 'slot', id: s.id })}
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold shrink-0 ${
                          selectedSlot?.id === s.id
                            ? 'bg-[#202020] text-white'
                            : 'bg-[#F6F4F0] text-[#202020]'
                        }`}
                      >
                        Slot {idx + 1}
                      </button>
                    ))}
                  </div>

                  {selectedSlot && (
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2.5">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Zoom ({selectedSlot.zoom.toFixed(1)}×)</span>
                          <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.1}
                            value={selectedSlot.zoom}
                            onChange={(e) =>
                              updateSlot(selectedSlot.id, {
                                zoom: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <div className="flex items-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateSlot(selectedSlot.id, {
                                photoRotation: (selectedSlot.photoRotation + 90) % 360,
                              })
                            }
                            className="flex-1 min-h-[38px] rounded-lg bg-white border border-[#E5E1DB] text-xs font-semibold inline-flex items-center justify-center gap-1"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                            Rotate
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateSlot(selectedSlot.id, {
                                panX: 0,
                                panY: 36,
                                zoom: 1,
                                photoRotation: 0,
                              })
                            }
                            className="min-h-[38px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-xs font-semibold"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 gap-2 max-h-56 overflow-y-auto">
                    {photos.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          const targetId = selectedSlot?.id || project.slots[0]?.id;
                          if (targetId) updateSlot(targetId, { photoId: p.id });
                        }}
                        className={`aspect-[3/4] rounded-lg overflow-hidden border-2 ${
                          selectedSlot?.photoId === p.id
                            ? 'border-[#202020]'
                            : 'border-transparent'
                        }`}
                      >
                        <img
                          src={p.dataUrl}
                          alt={p.label || 'Photo option'}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. FRAMES & ORNAMENTAL OVERLAYS */}
              {activeTab === 'frames' && (
                <div className="space-y-4">
                  {activeTheme && activeTheme.frameVariants.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-[#202020]">
                        {activeTheme.name} Frame Presets
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeTheme.frameVariants.map((fv) => (
                          <button
                            key={fv.id}
                            type="button"
                            onClick={() =>
                              onUpdateProject({
                                ...project,
                                frame: { ...project.frame, ...fv.frame },
                              })
                            }
                            className="min-h-[36px] px-3 rounded-lg bg-[#FAF8F5] border border-[#E5E1DB] hover:border-[#202020] text-xs font-semibold text-[#202020]"
                          >
                            {fv.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3">
                    <label className="text-xs text-[#737373] space-y-1">
                      <span>Border Color</span>
                      <input
                        type="color"
                        value={project.frame.borderColor}
                        onChange={(e) =>
                          onUpdateProject({
                            ...project,
                            frame: { ...project.frame, borderColor: e.target.value },
                          })
                        }
                        className="w-full h-10 rounded-lg cursor-pointer border border-[#E5E1DB]"
                      />
                    </label>
                    <label className="text-xs text-[#737373] space-y-1">
                      <span>Inner Line Color</span>
                      <input
                        type="color"
                        value={project.frame.innerBorderColor}
                        onChange={(e) =>
                          onUpdateProject({
                            ...project,
                            frame: { ...project.frame, innerBorderColor: e.target.value },
                          })
                        }
                        className="w-full h-10 rounded-lg cursor-pointer border border-[#E5E1DB]"
                      />
                    </label>
                  </div>

                  <label className="block text-xs text-[#737373] space-y-1">
                    <span>Border Thickness ({project.frame.borderThickness}px)</span>
                    <input
                      type="range"
                      min={0}
                      max={16}
                      value={project.frame.borderThickness}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          frame: { ...project.frame, borderThickness: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-[#202020]"
                    />
                  </label>

                  <label className="block text-xs text-[#737373] space-y-1">
                    <span>Corner Radius ({project.frame.borderRadius}px)</span>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      value={project.frame.borderRadius}
                      onChange={(e) => {
                        const r = Number(e.target.value);
                        onUpdateProject({
                          ...project,
                          frame: { ...project.frame, borderRadius: r },
                          slots: project.slots.map((s) => ({ ...s, borderRadius: r })),
                        });
                      }}
                      className="w-full accent-[#202020]"
                    />
                  </label>

                  <label className="block text-xs text-[#737373] space-y-1">
                    <span>Drop Shadow ({project.frame.shadow})</span>
                    <input
                      type="range"
                      min={0}
                      max={24}
                      value={project.frame.shadow}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          frame: { ...project.frame, shadow: Number(e.target.value) },
                        })
                      }
                      className="w-full accent-[#202020]"
                    />
                  </label>

                  <div className="grid grid-cols-2 gap-3">
                    <label className="block text-xs text-[#737373] space-y-1">
                      <span>Outer Padding ({project.frame.padding}%)</span>
                      <input
                        type="range"
                        min={2}
                        max={14}
                        step={0.5}
                        value={project.frame.padding}
                        onChange={(e) => {
                          const padding = Number(e.target.value);
                          const ids = project.slots.map((s) => s.photoId);
                          onUpdateProject({
                            ...project,
                            frame: { ...project.frame, padding },
                            slots: project.isCustomStudio
                              ? project.slots
                              : generateLayoutSlots(
                                  project.slots.length,
                                  project.format.id,
                                  padding,
                                  project.frame.spacing,
                                  ids
                                ),
                          });
                        }}
                        className="w-full accent-[#202020]"
                      />
                    </label>
                    <label className="block text-xs text-[#737373] space-y-1">
                      <span>Slot Spacing ({project.frame.spacing}%)</span>
                      <input
                        type="range"
                        min={0}
                        max={8}
                        step={0.5}
                        value={project.frame.spacing}
                        onChange={(e) => {
                          const spacing = Number(e.target.value);
                          const ids = project.slots.map((s) => s.photoId);
                          onUpdateProject({
                            ...project,
                            frame: { ...project.frame, spacing },
                            slots: project.isCustomStudio
                              ? project.slots
                              : generateLayoutSlots(
                                  project.slots.length,
                                  project.format.id,
                                  project.frame.padding,
                                  spacing,
                                  ids
                                ),
                          });
                        }}
                        className="w-full accent-[#202020]"
                      />
                    </label>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs text-[#737373]">Frame Treatment</span>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                      {FRAME_STYLES.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              frame: {
                                ...project.frame,
                                filmStyle: st.id,
                                innerBorderWidth:
                                  st.id === 'minimal-double' ||
                                  st.id === 'storybook-arch' ||
                                  st.id === 'disco-gold'
                                    ? 2
                                    : project.frame.innerBorderWidth,
                              },
                            })
                          }
                          className={`min-h-[38px] px-1.5 rounded-lg border text-[11px] font-semibold ${
                            project.frame.filmStyle === st.id
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Ornamental Frame Overlays */}
                  <div className="pt-3 border-t border-[#E5E1DB] space-y-2">
                    <span className="text-xs font-semibold text-[#202020]">
                      Ornamental Frame Overlays
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {DECORATION_TYPES.map((dec) => {
                        const existing = project.decorations.find(
                          (d) => d.kind === dec.kind
                        );
                        return (
                          <button
                            key={dec.kind}
                            type="button"
                            onClick={() => {
                              if (existing) {
                                onUpdateProject({
                                  ...project,
                                  decorations: project.decorations.filter(
                                    (d) => d.kind !== dec.kind
                                  ),
                                });
                              } else {
                                onUpdateProject({
                                  ...project,
                                  decorations: [
                                    ...project.decorations,
                                    {
                                      id: uid('deco'),
                                      kind: dec.kind,
                                      color: project.accentColor || '#C4A574',
                                      secondaryColor: '#FFFFFF',
                                      opacity: 0.9,
                                      label:
                                        dec.kind === 'number-badge'
                                          ? '01'
                                          : dec.kind === 'date-stamp'
                                            ? "'26 12 01"
                                            : undefined,
                                    },
                                  ],
                                });
                              }
                            }}
                            className={`min-h-[38px] px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold text-left ${
                              existing
                                ? 'bg-[#202020] text-white border-[#202020]'
                                : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB]'
                            }`}
                          >
                            {dec.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* 4. STICKERS & FAN ASSET LIBRARY */}
              {activeTab === 'stickers' && (
                <div className="space-y-3.5">
                  <input
                    ref={assetSwapRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSwapAssetPhoto}
                    className="hidden"
                  />
                  <input
                    ref={stickerCustomImgRef}
                    type="file"
                    accept="image/*"
                    onChange={handleStickerCustomPhoto}
                    className="hidden"
                  />

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={stickerSearch}
                      onChange={(e) => setStickerSearch(e.target.value)}
                      placeholder="Search drivers, Frieren, cars, disco..."
                      aria-label="Search stickers"
                      className="w-full min-h-[38px] pl-9 pr-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] text-xs text-[#202020] placeholder:text-[#737373] focus:outline-none focus:border-[#202020]"
                    />
                  </div>

                  {!stickerSearch.trim() && (
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                      {STICKER_CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setStickerCat(cat)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                            stickerCat === cat
                              ? 'bg-[#202020] text-white'
                              : 'bg-[#F6F4F0] text-[#737373] hover:text-[#202020]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Interactive Frieren 6-Character Expression & Chibi Studio */}
                  {(activeTheme?.animeSeriesId === 'frieren' ||
                    stickerCat === 'Characters') &&
                    !stickerSearch.trim() && (
                      <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#202020]">
                            Frieren Party Gallery
                          </span>
                          <span className="text-[10px] text-[#737373]">
                            Tap pose or chibi to add
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {frierenCollection.characters.map((ch) => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => setFrierenCharId(ch.id)}
                              className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold shrink-0 ${
                                frierenCharId === ch.id
                                  ? 'bg-[#202020] text-white'
                                  : 'bg-white border border-[#E5E1DB] text-[#202020]'
                              }`}
                            >
                              {ch.name}
                            </button>
                          ))}
                        </div>
                        {(() => {
                          const activeChar =
                            frierenCollection.characters.find(
                              (c) => c.id === frierenCharId
                            ) || frierenCollection.characters[0];
                          return (
                            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                              {activeChar.variations.map((v) => {
                                const def = getStickerById(v.stickerId);
                                const url = def ? getStickerPreviewUrl(def) : null;
                                return (
                                  <button
                                    key={v.id}
                                    type="button"
                                    onClick={() => {
                                      if (!def) return;
                                      const created = {
                                        id: uid('stk'),
                                        stickerId: def.id,
                                        x: 50,
                                        y: 50,
                                        size: 18,
                                        rotation: 0,
                                        color: def.defaultColor,
                                        opacity: 1,
                                        locked: false,
                                        label: `${activeChar.name} (${v.label})`,
                                      };
                                      onUpdateProject({
                                        ...project,
                                        stickers: [...project.stickers, created],
                                      });
                                      setSelection({ kind: 'sticker', id: created.id });
                                    }}
                                    className="p-1.5 rounded-lg bg-white border border-[#E5E1DB] hover:border-[#202020] flex flex-col items-center gap-0.5"
                                  >
                                    {url && (
                                      <img
                                        src={url}
                                        alt={`${activeChar.name} ${v.label}`}
                                        className="w-9 h-9 object-contain"
                                      />
                                    )}
                                    <span className="text-[9px] font-semibold text-[#202020] truncate w-full text-center">
                                      {v.label}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          );
                        })()}
                      </div>
                    )}

                  {/* Editable F1 Roster & Driver/Car Photo Swap Drawer */}
                  {(activeTheme?.f1TeamId ||
                    stickerCat === 'People / Drivers / Artists' ||
                    stickerCat === 'Vehicles') &&
                    !stickerSearch.trim() && (
                      <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#202020]">
                            Editable Lineup &amp; Photo Slots
                          </span>
                          <span className="text-[10px] text-[#737373]">
                            Swap with your own photos
                          </span>
                        </div>
                        <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                          {(activeTheme?.f1TeamId
                            ? f1Rosters.filter(
                                (d) => d.teamId === activeTheme.f1TeamId
                              )
                            : f1Rosters
                          ).map((driver) => (
                            <div
                              key={driver.id}
                              className="flex items-center gap-1.5 bg-white p-1.5 rounded-lg border border-[#E5E1DB]"
                            >
                              <input
                                type="text"
                                value={driver.name}
                                aria-label={`Edit driver name ${driver.id}`}
                                onChange={(e) =>
                                  onUpdateF1Rosters(
                                    f1Rosters.map((item) =>
                                      item.id === driver.id
                                        ? { ...item, name: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className="flex-1 min-w-0 px-2 py-1 rounded bg-[#FAF8F5] border border-[#E5E1DB] text-[11px] font-semibold text-[#202020]"
                              />
                              <input
                                type="text"
                                value={driver.number}
                                aria-label={`Edit driver number ${driver.id}`}
                                onChange={(e) =>
                                  onUpdateF1Rosters(
                                    f1Rosters.map((item) =>
                                      item.id === driver.id
                                        ? { ...item, number: e.target.value }
                                        : item
                                    )
                                  )
                                }
                                className="w-10 px-1 py-1 rounded bg-[#FAF8F5] border border-[#E5E1DB] text-[11px] font-bold text-center tabular-nums"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  setSwapAssetKey(driver.replaceableKey);
                                  assetSwapRef.current?.click();
                                }}
                                className="px-2 py-1 rounded bg-[#202020] text-white text-[10px] font-semibold shrink-0"
                              >
                                Photo
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  <div className="grid grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-0.5">
                    {displayedStickers.map((def) => {
                      const previewUrl = getStickerPreviewUrl(
                        def,
                        customAssetPhotos,
                        undefined,
                        f1Rosters
                      );
                      const isCustomPhoto = Boolean(
                        def.replaceableKey && customAssetPhotos[def.replaceableKey]
                      );
                      return (
                        <button
                          key={def.id}
                          type="button"
                          onClick={() => {
                            const created = {
                              id: uid('stk'),
                              stickerId: def.id,
                              x: 50,
                              y: 50,
                              size: def.svgMarkup ? 16 : 12,
                              rotation: 0,
                              color: def.defaultColor,
                              opacity: 1,
                              locked: false,
                            };
                            onUpdateProject({
                              ...project,
                              stickers: [...project.stickers, created],
                            });
                            setSelection({ kind: 'sticker', id: created.id });
                          }}
                          aria-label={`Add ${def.name} sticker`}
                          className="p-2 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] hover:border-[#202020] flex flex-col items-center gap-1"
                        >
                          {previewUrl ? (
                            <img
                              src={previewUrl}
                              alt={def.name}
                              className={`w-9 h-9 ${
                                isCustomPhoto
                                  ? 'object-cover rounded-md'
                                  : 'object-contain'
                              }`}
                            />
                          ) : (
                            <svg viewBox={def.viewBox} className="w-7 h-7">
                              {def.paths.map((p, idx) => (
                                <path
                                  key={idx}
                                  d={p.d}
                                  fill={
                                    p.fill === 'white'
                                      ? '#FFFFFF'
                                      : p.fill === 'current'
                                        ? def.defaultColor
                                        : 'none'
                                  }
                                  stroke={p.stroke === 'current' ? def.defaultColor : 'none'}
                                  strokeWidth={p.strokeWidth || 2}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              ))}
                            </svg>
                          )}
                          <span className="text-[10px] text-[#737373] truncate w-full text-center">
                            {def.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {selectedSticker && (
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#202020]">
                          Selected Sticker
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateSticker(selectedSticker.id, {
                                locked: !selectedSticker.locked,
                              })
                            }
                            aria-label={
                              selectedSticker.locked ? 'Unlock sticker' : 'Lock sticker'
                            }
                            className={`min-h-[34px] px-2 rounded border text-[11px] font-semibold inline-flex items-center gap-1 ${
                              selectedSticker.locked
                                ? 'bg-[#202020] text-white border-[#202020]'
                                : 'bg-white border-[#E5E1DB] text-[#202020]'
                            }`}
                          >
                            {selectedSticker.locked ? (
                              <>
                                <Lock className="w-3 h-3" />
                                Locked
                              </>
                            ) : (
                              <>
                                <Unlock className="w-3 h-3" />
                                Lock
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const dup = {
                                ...selectedSticker,
                                id: uid('stk'),
                                locked: false,
                                x: Math.min(90, selectedSticker.x + 6),
                                y: Math.min(90, selectedSticker.y + 6),
                              };
                              onUpdateProject({
                                ...project,
                                stickers: [...project.stickers, dup],
                              });
                              setSelection({ kind: 'sticker', id: dup.id });
                            }}
                            aria-label="Duplicate sticker"
                            className="min-h-[34px] min-w-[34px] rounded bg-white border border-[#E5E1DB] flex items-center justify-center"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const idx = project.stickers.findIndex(
                                (s) => s.id === selectedSticker.id
                              );
                              if (idx > 0) {
                                const arr = [...project.stickers];
                                [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                                onUpdateProject({ ...project, stickers: arr });
                              }
                            }}
                            aria-label="Send sticker backward"
                            className="min-h-[34px] min-w-[34px] rounded bg-white border border-[#E5E1DB] flex items-center justify-center"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const idx = project.stickers.findIndex(
                                (s) => s.id === selectedSticker.id
                              );
                              if (idx < project.stickers.length - 1) {
                                const arr = [...project.stickers];
                                [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
                                onUpdateProject({ ...project, stickers: arr });
                              }
                            }}
                            aria-label="Bring sticker forward"
                            className="min-h-[34px] min-w-[34px] rounded bg-white border border-[#E5E1DB] flex items-center justify-center"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateProject({
                                ...project,
                                stickers: project.stickers.filter(
                                  (s) => s.id !== selectedSticker.id
                                ),
                              });
                              setSelection(null);
                            }}
                            aria-label="Delete sticker"
                            className="min-h-[34px] min-w-[34px] rounded bg-white border border-[#E5E1DB] text-red-600 flex items-center justify-center"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => stickerCustomImgRef.current?.click()}
                          className="min-h-[32px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-[11px] font-semibold text-[#202020] hover:border-[#202020]"
                        >
                          Replace with Photo
                        </button>
                        {selectedSticker.customImageDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              updateSticker(selectedSticker.id, {
                                customImageDataUrl: undefined,
                              })
                            }
                            className="min-h-[32px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-[11px] font-semibold text-[#737373]"
                          >
                            Restore Artwork
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Size ({selectedSticker.size}%)</span>
                          <input
                            type="range"
                            min={5}
                            max={40}
                            value={selectedSticker.size}
                            onChange={(e) =>
                              updateSticker(selectedSticker.id, {
                                size: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Rotate ({selectedSticker.rotation}°)</span>
                          <input
                            type="range"
                            min={-180}
                            max={180}
                            value={selectedSticker.rotation}
                            onChange={(e) =>
                              updateSticker(selectedSticker.id, {
                                rotation: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Opacity ({Math.round(selectedSticker.opacity * 100)}%)</span>
                          <input
                            type="range"
                            min={0.1}
                            max={1}
                            step={0.05}
                            value={selectedSticker.opacity}
                            onChange={(e) =>
                              updateSticker(selectedSticker.id, {
                                opacity: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Color</span>
                          <input
                            type="color"
                            value={selectedSticker.color}
                            onChange={(e) =>
                              updateSticker(selectedSticker.id, {
                                color: e.target.value,
                              })
                            }
                            className="w-full h-8 rounded border border-[#E5E1DB]"
                          />
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* 5. PARTICLES */}
              {activeTab === 'particles' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-[#202020] block">
                        Particle Atmosphere
                      </span>
                      <span className="text-[11px] text-[#737373]">
                        Rendered live and baked cleanly into 300 DPI exports.
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject({
                            ...project,
                            particles: {
                              ...project.particles,
                              enabled: !project.particles.enabled,
                              preset:
                                !project.particles.enabled &&
                                project.particles.preset === 'none'
                                  ? 'ferrari-sparks'
                                  : project.particles.preset,
                            },
                          })
                        }
                        className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
                          project.particles.enabled
                            ? 'bg-[#202020] text-white border-[#202020]'
                            : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB]'
                        }`}
                      >
                        {project.particles.enabled ? 'Enabled' : 'Disabled'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateProject({
                            ...project,
                            particles: activeTheme
                              ? { ...activeTheme.particles }
                              : getDefaultParticleConfig('none'),
                          })
                        }
                        className="min-h-[38px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-xs font-semibold text-[#737373] hover:text-[#202020]"
                      >
                        Reset
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs text-[#737373]">Effect Preset</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PARTICLE_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                enabled: preset.id !== 'none',
                                preset: preset.id as ParticlePresetId,
                                primaryColor: preset.primaryColor,
                                secondaryColor: preset.secondaryColor,
                              },
                            })
                          }
                          className={`min-h-[40px] px-2.5 py-1.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between gap-2 ${
                            project.particles.preset === preset.id
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          <span className="truncate">{preset.label}</span>
                          {preset.id !== 'none' && (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: preset.primaryColor }}
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Intensity ({Math.round(project.particles.intensity * 100)}%)</span>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={project.particles.intensity}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                intensity: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full accent-[#202020]"
                        />
                      </label>
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Opacity ({Math.round(project.particles.opacity * 100)}%)</span>
                        <input
                          type="range"
                          min={0.1}
                          max={1}
                          step={0.05}
                          value={project.particles.opacity}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                opacity: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full accent-[#202020]"
                        />
                      </label>
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Size ({project.particles.size.toFixed(1)}×)</span>
                        <input
                          type="range"
                          min={0.5}
                          max={2}
                          step={0.1}
                          value={project.particles.size}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                size: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full accent-[#202020]"
                        />
                      </label>
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Density ({project.particles.density})</span>
                        <input
                          type="range"
                          min={12}
                          max={60}
                          step={2}
                          value={project.particles.density}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                density: Number(e.target.value),
                              },
                            })
                          }
                          className="w-full accent-[#202020]"
                        />
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Primary Particle Color</span>
                        <input
                          type="color"
                          value={project.particles.primaryColor}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                primaryColor: e.target.value,
                              },
                            })
                          }
                          className="w-full h-9 rounded-lg border border-[#E5E1DB]"
                        />
                      </label>
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Secondary Accent Color</span>
                        <input
                          type="color"
                          value={project.particles.secondaryColor}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              particles: {
                                ...project.particles,
                                secondaryColor: e.target.value,
                              },
                            })
                          }
                          className="w-full h-9 rounded-lg border border-[#E5E1DB]"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* 6. FILTERS */}
              {activeTab === 'filters' && (
                <div className="grid grid-cols-3 gap-2">
                  {FILTER_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onUpdateProject({ ...project, filter: f.id })}
                      className={`min-h-[44px] px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                        project.filter === f.id
                          ? 'bg-[#202020] text-white border-[#202020]'
                          : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB] hover:bg-[#EAE6DF]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              {/* 7. BACKGROUND */}
              {activeTab === 'background' && (
                <div className="space-y-4">
                  {activeTheme && activeTheme.backgroundVariants.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-[#202020]">
                        {activeTheme.name} Backgrounds
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeTheme.backgroundVariants.map((bv) => (
                          <button
                            key={bv.id}
                            type="button"
                            onClick={() =>
                              onUpdateProject({
                                ...project,
                                background: { ...project.background, ...bv.background },
                              })
                            }
                            className="min-h-[36px] px-3 rounded-lg bg-[#FAF8F5] border border-[#E5E1DB] hover:border-[#202020] text-xs font-semibold text-[#202020]"
                          >
                            {bv.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-5 gap-1.5">
                    {(['solid', 'gradient', 'pattern', 'image', 'transparent'] as const).map(
                      (bgType) => (
                        <button
                          key={bgType}
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              background: { ...project.background, type: bgType },
                            })
                          }
                          className={`min-h-[38px] rounded-lg border text-[11px] font-semibold capitalize ${
                            project.background.type === bgType
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          {bgType === 'transparent' ? 'Clear' : bgType}
                        </button>
                      )
                    )}
                  </div>

                  {project.background.type === 'gradient' ? (
                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>Start Color</span>
                        <input
                          type="color"
                          value={project.background.gradientFrom}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              background: {
                                ...project.background,
                                gradientFrom: e.target.value,
                              },
                            })
                          }
                          className="w-full h-10 rounded-lg border border-[#E5E1DB]"
                        />
                      </label>
                      <label className="text-xs text-[#737373] space-y-1">
                        <span>End Color</span>
                        <input
                          type="color"
                          value={project.background.gradientTo}
                          onChange={(e) =>
                            onUpdateProject({
                              ...project,
                              background: {
                                ...project.background,
                                gradientTo: e.target.value,
                              },
                            })
                          }
                          className="w-full h-10 rounded-lg border border-[#E5E1DB]"
                        />
                      </label>
                    </div>
                  ) : project.background.type === 'image' ? (
                    <div>
                      <input
                        ref={bgUploadRef}
                        type="file"
                        accept="image/*"
                        onChange={handleUploadBackgroundImage}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => bgUploadRef.current?.click()}
                        className="w-full min-h-[44px] rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020]"
                      >
                        Upload Background Image
                      </button>
                    </div>
                  ) : (
                    <label className="block text-xs text-[#737373] space-y-1">
                      <span>Base Color</span>
                      <input
                        type="color"
                        value={project.background.color}
                        onChange={(e) =>
                          onUpdateProject({
                            ...project,
                            background: { ...project.background, color: e.target.value },
                          })
                        }
                        className="w-full h-10 rounded-lg border border-[#E5E1DB]"
                      />
                    </label>
                  )}

                  <div className="space-y-1.5">
                    <span className="text-xs text-[#737373]">Texture &amp; Pattern Overlay</span>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {PATTERN_OPTIONS.map((pat) => (
                        <button
                          key={pat.id}
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              background: {
                                ...project.background,
                                patternId: pat.id,
                              },
                            })
                          }
                          className={`min-h-[38px] px-2 rounded-lg border text-[11px] font-semibold ${
                            project.background.patternId === pat.id
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white text-[#202020] border-[#E5E1DB]'
                          }`}
                        >
                          {pat.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* 8. TEXT */}
              {activeTab === 'text' && (
                <div className="space-y-4">
                  {activeTheme?.captions && activeTheme.captions.length > 0 && (
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-[#202020]">
                        {activeTheme.name} Captions
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {activeTheme.captions.map((cap) => (
                          <button
                            key={cap}
                            type="button"
                            onClick={() => {
                              const created = {
                                id: uid('txt'),
                                text: cap,
                                x: 50,
                                y: 92,
                                fontFamily: activeTheme.fontFamily,
                                fontSize: 18,
                                color: activeTheme.previewText || '#202020',
                                align: 'center' as const,
                                letterSpacing: 1.5,
                                rotation: 0,
                                shadow: false,
                                outlineColor: '#FFFFFF',
                                outlineWidth: 0,
                                bold: true,
                                italic: false,
                              };
                              onUpdateProject({
                                ...project,
                                texts: [...project.texts, created],
                              });
                              setSelection({ kind: 'text', id: created.id });
                            }}
                            className="min-h-[34px] px-2.5 rounded-lg bg-[#FAF8F5] border border-[#E5E1DB] hover:border-[#202020] text-[11px] font-semibold text-[#202020]"
                          >
                            + {cap}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5">
                    {TEXT_PRESETS.map((pre) => (
                      <button
                        key={pre.label}
                        type="button"
                        onClick={() => {
                          const created = {
                            id: uid('txt'),
                            text: pre.text,
                            x: 50,
                            y: 91,
                            fontFamily: pre.font,
                            fontSize: 18,
                            color: '#202020',
                            align: 'center' as const,
                            letterSpacing: 1,
                            rotation: 0,
                            shadow: false,
                            outlineColor: '#FFFFFF',
                            outlineWidth: 0,
                            bold: false,
                            italic: false,
                          };
                          onUpdateProject({
                            ...project,
                            texts: [...project.texts, created],
                          });
                          setSelection({ kind: 'text', id: created.id });
                        }}
                        className="min-h-[36px] px-3 rounded-lg bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#EAE6DF]"
                      >
                        + {pre.label}
                      </button>
                    ))}
                  </div>

                  {selectedText ? (
                    <div className="p-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-[#202020]">
                          Edit Text Layer
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateProject({
                              ...project,
                              texts: project.texts.filter((t) => t.id !== selectedText.id),
                            });
                            setSelection(null);
                          }}
                          className="text-xs font-semibold text-red-600 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>

                      <input
                        type="text"
                        value={selectedText.text}
                        onChange={(e) =>
                          updateText(selectedText.id, { text: e.target.value })
                        }
                        aria-label="Text content"
                        className="w-full min-h-[40px] px-3 rounded-lg bg-white border border-[#E5E1DB] text-sm"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={selectedText.fontFamily}
                          onChange={(e) =>
                            updateText(selectedText.id, {
                              fontFamily: e.target.value as FontChoice,
                            })
                          }
                          aria-label="Font family"
                          className="min-h-[40px] px-2 rounded-lg bg-white border border-[#E5E1DB] text-xs"
                        >
                          {FONT_OPTIONS.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>

                        <input
                          type="color"
                          value={selectedText.color}
                          onChange={(e) =>
                            updateText(selectedText.id, { color: e.target.value })
                          }
                          aria-label="Text color"
                          className="w-full h-10 rounded-lg border border-[#E5E1DB]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Size ({selectedText.fontSize})</span>
                          <input
                            type="range"
                            min={10}
                            max={42}
                            value={selectedText.fontSize}
                            onChange={(e) =>
                              updateText(selectedText.id, {
                                fontSize: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Spacing ({selectedText.letterSpacing})</span>
                          <input
                            type="range"
                            min={0}
                            max={8}
                            step={0.5}
                            value={selectedText.letterSpacing}
                            onChange={(e) =>
                              updateText(selectedText.id, {
                                letterSpacing: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Rotation ({selectedText.rotation}°)</span>
                          <input
                            type="range"
                            min={-45}
                            max={45}
                            value={selectedText.rotation}
                            onChange={(e) =>
                              updateText(selectedText.id, {
                                rotation: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                        <label className="text-xs text-[#737373] space-y-1">
                          <span>Outline ({selectedText.outlineWidth}px)</span>
                          <input
                            type="range"
                            min={0}
                            max={4}
                            step={0.5}
                            value={selectedText.outlineWidth}
                            onChange={(e) =>
                              updateText(selectedText.id, {
                                outlineWidth: Number(e.target.value),
                              })
                            }
                            className="w-full accent-[#202020]"
                          />
                        </label>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateText(selectedText.id, { bold: !selectedText.bold })
                          }
                          className={`min-h-[34px] px-3 rounded-lg border text-xs font-bold ${
                            selectedText.bold
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white border-[#E5E1DB]'
                          }`}
                        >
                          B
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateText(selectedText.id, { italic: !selectedText.italic })
                          }
                          className={`min-h-[34px] px-3 rounded-lg border text-xs italic ${
                            selectedText.italic
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white border-[#E5E1DB]'
                          }`}
                        >
                          I
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateText(selectedText.id, { shadow: !selectedText.shadow })
                          }
                          className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold ${
                            selectedText.shadow
                              ? 'bg-[#202020] text-white border-[#202020]'
                              : 'bg-white border-[#E5E1DB]'
                          }`}
                        >
                          Shadow
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs text-[#737373]">
                      Tap a text preset above or tap any text on the canvas to edit it.
                    </p>
                  )}
                </div>
              )}

              {/* 9. ADJUSTMENTS */}
              {activeTab === 'adjustments' && (
                <div className="space-y-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProject({
                          ...project,
                          adjustments: getDefaultAdjustments(),
                        })
                      }
                      className="text-xs font-semibold text-[#737373] hover:text-[#202020]"
                    >
                      Reset Adjustments
                    </button>
                  </div>
                  {(
                    [
                      { key: 'brightness', label: 'Brightness', min: -50, max: 50 },
                      { key: 'contrast', label: 'Contrast', min: -50, max: 50 },
                      { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
                      { key: 'temperature', label: 'Temperature', min: -50, max: 50 },
                      { key: 'blur', label: 'Blur', min: 0, max: 10 },
                      { key: 'vignette', label: 'Vignette', min: 0, max: 100 },
                      { key: 'grain', label: 'Grain', min: 0, max: 100 },
                      { key: 'fade', label: 'Fade', min: 0, max: 100 },
                    ] as { key: keyof PhotoAdjustments; label: string; min: number; max: number }[]
                  ).map((item) => (
                    <label key={item.key} className="block text-xs text-[#737373] space-y-1">
                      <div className="flex justify-between">
                        <span>{item.label}</span>
                        <span className="tabular-nums font-medium text-[#202020]">
                          {project.adjustments[item.key]}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={item.min}
                        max={item.max}
                        value={project.adjustments[item.key]}
                        onChange={(e) =>
                          onUpdateProject({
                            ...project,
                            adjustments: {
                              ...project.adjustments,
                              [item.key]: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full accent-[#202020]"
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
