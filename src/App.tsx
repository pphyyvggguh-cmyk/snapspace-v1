import { useEffect, useMemo, useState } from 'react';
import { ClassicBoothView } from './components/ClassicBoothView';
import { ExportCenterView } from './components/ExportCenterView';
import { HomeView } from './components/HomeView';
import { LiveBoothView } from './components/LiveBoothView';
import { Navbar } from './components/Navbar';
import { PhotoEditorView } from './components/PhotoEditorView';
import { PrintSheetView } from './components/PrintSheetView';
import { SettingsView } from './components/SettingsView';
import { ThemeGalleryView } from './components/ThemeGalleryView';
import { DEFAULT_F1_ROSTERS } from './data/fanCollections';
import { SAMPLE_PHOTOS } from './data/themes';
import {
  AppSettings,
  F1DriverProfile,
  PhotoAsset,
  PrintFormatSpec,
  PrintSheetItem,
  ProjectDocument,
  RouteId,
  SavedCreation,
  SongMiniTheme,
  ThemePack,
} from './types/snapspace';
import { computePrintPixelDimensions } from './utils/printMath';
import {
  HistoryState,
  applySongThemeToProject,
  applyThemeToProject,
  createDefaultProject,
  createHistory,
  normalizeProject,
  pushHistory,
  redoHistory,
  uid,
  undoHistory,
} from './utils/projectFactory';
import {
  DEFAULT_SETTINGS,
  clearAllLocalStorageData,
  deleteCreation,
  deletePhotoAsset,
  deletePrintSheetItem,
  loadCreations,
  loadCustomAssetPhotos,
  loadF1Rosters,
  loadPrintSheetItems,
  loadSavedPhotos,
  loadSettings,
  saveCreation,
  saveCustomAssetPhoto,
  saveF1Rosters,
  savePhotoAsset,
  savePrintSheetItem,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [route, setRoute] = useState<RouteId>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'studio';
    }
    return 'home';
  });

  const [settings, setSettings] = useState<AppSettings>(() =>
    typeof window !== 'undefined' ? loadSettings() : DEFAULT_SETTINGS
  );
  const [userPhotos, setUserPhotos] = useState<PhotoAsset[]>([]);
  const [creations, setCreations] = useState<SavedCreation[]>([]);
  const [sheetItems, setSheetItems] = useState<PrintSheetItem[]>([]);
  const [f1Rosters, setF1Rosters] = useState<F1DriverProfile[]>(() =>
    typeof window !== 'undefined'
      ? loadF1Rosters(DEFAULT_F1_ROSTERS)
      : DEFAULT_F1_ROSTERS
  );
  const [customAssetPhotos, setCustomAssetPhotos] = useState<Record<string, string>>(() =>
    typeof window !== 'undefined' ? loadCustomAssetPhotos() : {}
  );

  const [history, setHistory] = useState<HistoryState<ProjectDocument>>(() =>
    createHistory(createDefaultProject(SAMPLE_PHOTOS, 'strip-2x6', 300, false))
  );

  // Hydrate persisted IndexedDB state on mount
  useEffect(() => {
    let active = true;
    const initialDpi = loadSettings().defaultDpi;
    Promise.all([loadSavedPhotos(), loadCreations(), loadPrintSheetItems()]).then(
      ([savedPhotos, savedCreations, savedSheet]) => {
        if (!active) return;
        if (savedPhotos.length > 0) {
          setUserPhotos(savedPhotos);
          setHistory(
            createHistory(
              createDefaultProject(savedPhotos, 'strip-2x6', initialDpi, false)
            )
          );
        }
        setCreations(
          savedCreations.map((c) => ({ ...c, project: normalizeProject(c.project) }))
        );
        setSheetItems(savedSheet);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  const studioPhotos = useMemo(
    () => (userPhotos.length > 0 ? userPhotos : SAMPLE_PHOTOS),
    [userPhotos]
  );

  const activeProject = history.present;

  const updateProject = (next: ProjectDocument, recordHistory = true) => {
    setHistory((prev) =>
      recordHistory ? pushHistory(prev, next) : { ...prev, present: next }
    );
  };

  const handleNavigate = (target: RouteId) => {
    if (target === 'custom-studio' && !activeProject.isCustomStudio) {
      const blank = createDefaultProject(
        studioPhotos,
        '4r',
        settings.defaultDpi,
        true
      );
      setHistory(createHistory(blank));
    } else if (target === 'studio' && activeProject.isCustomStudio) {
      setHistory((prev) =>
        pushHistory(prev, { ...prev.present, isCustomStudio: false })
      );
    }
    setRoute(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddPhotos = async (newPhotos: PhotoAsset[]) => {
    setUserPhotos((prev) => [...prev, ...newPhotos]);
    for (const p of newPhotos) {
      await savePhotoAsset(p);
    }
    // Auto-fill empty slots or assign to first slots if previously using samples
    setHistory((prev) => {
      const hadUserPhotos = userPhotos.length > 0;
      const combined = hadUserPhotos ? [...userPhotos, ...newPhotos] : newPhotos;
      const nextSlots = prev.present.slots.map((slot, idx) => {
        if (!hadUserPhotos || !slot.photoId || slot.photoId.startsWith('sample-')) {
          return {
            ...slot,
            photoId: combined[idx % combined.length]?.id || slot.photoId,
          };
        }
        return slot;
      });
      return pushHistory(prev, { ...prev.present, slots: nextSlots });
    });
  };

  const handleReplacePhotoAt = async (index: number, photo: PhotoAsset) => {
    const oldId = userPhotos[index]?.id;
    setUserPhotos((prev) => prev.map((p, i) => (i === index ? photo : p)));
    await savePhotoAsset(photo);
    if (oldId) await deletePhotoAsset(oldId);

    setHistory((prev) => {
      const nextSlots = prev.present.slots.map((s) =>
        s.photoId === oldId ? { ...s, photoId: photo.id } : s
      );
      return pushHistory(prev, { ...prev.present, slots: nextSlots });
    });
  };

  const handleReorderPhotos = (fromIdx: number, toIdx: number) => {
    setUserPhotos((prev) => {
      const arr = [...prev];
      const [moved] = arr.splice(fromIdx, 1);
      arr.splice(toIdx, 0, moved);
      return arr;
    });
  };

  const handleRemovePhoto = async (id: string) => {
    setUserPhotos((prev) => prev.filter((p) => p.id !== id));
    await deletePhotoAsset(id);
  };

  const handleApplyTheme = (
    theme: ThemePack,
    variantId: string,
    frameVariantId?: string,
    backgroundVariantId?: string
  ) => {
    const next = applyThemeToProject(
      activeProject,
      theme,
      studioPhotos,
      variantId,
      frameVariantId,
      backgroundVariantId
    );
    setHistory((prev) => pushHistory(prev, next));
    setRoute('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplySongTheme = (song: SongMiniTheme) => {
    const next = applySongThemeToProject(activeProject, song, studioPhotos);
    setHistory((prev) => pushHistory(prev, next));
    setRoute('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateF1Rosters = (nextRosters: F1DriverProfile[]) => {
    setF1Rosters(nextRosters);
    saveF1Rosters(nextRosters);
  };

  const handleUpdateCustomAssetPhoto = (key: string, dataUrl: string | null) => {
    const updated = saveCustomAssetPhoto(key, dataUrl);
    setCustomAssetPhotos(updated);
  };

  const handleResetProject = () => {
    const fresh = createDefaultProject(
      studioPhotos,
      activeProject.format.id,
      settings.defaultDpi,
      activeProject.isCustomStudio
    );
    setHistory((prev) => pushHistory(prev, fresh));
  };

  const handleSaveCreation = async (thumbnailDataUrl: string) => {
    const dims = computePrintPixelDimensions(activeProject.format);
    const creation: SavedCreation = {
      id: uid('cre'),
      title: activeProject.name || 'Snapspace Creation',
      thumbnailDataUrl,
      formatLabel: `${activeProject.format.shortLabel} · ${dims.widthPx}×${dims.heightPx}px`,
      pixelWidth: dims.widthPx,
      pixelHeight: dims.heightPx,
      widthIn: dims.widthIn,
      heightIn: dims.heightIn,
      project: activeProject,
      createdAt: Date.now(),
    };
    await saveCreation(creation);
    setCreations((prev) => [creation, ...prev]);
  };

  const handleLoadCreation = (creation: SavedCreation) => {
    setHistory(createHistory(normalizeProject(creation.project)));
    setRoute(creation.project.isCustomStudio ? 'custom-studio' : 'studio');
  };

  const handleDeleteCreation = async (id: string) => {
    await deleteCreation(id);
    setCreations((prev) => prev.filter((c) => c.id !== id));
  };

  const handleAddToPrintSheet = async (
    imageDataUrl: string,
    widthIn: number,
    heightIn: number,
    title: string
  ) => {
    const item: PrintSheetItem = {
      id: uid('sheet'),
      creationId: activeProject.id,
      title,
      imageDataUrl,
      widthIn,
      heightIn,
      xIn: 0.4 + (sheetItems.length % 3) * 2.3,
      yIn: 0.4 + Math.floor(sheetItems.length / 3) * 3.2,
      scale: 1,
      rotation: 0,
    };
    await savePrintSheetItem(item);
    setSheetItems((prev) => [...prev, item]);
  };

  const handleUpdateSheetItem = async (updated: PrintSheetItem) => {
    await savePrintSheetItem(updated);
    setSheetItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const handleDeleteSheetItem = async (id: string) => {
    await deletePrintSheetItem(id);
    setSheetItems((prev) => prev.filter((i) => i.id !== id));
  };

  const handleUpdateSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleClearLocalData = async () => {
    await clearAllLocalStorageData();
    setUserPhotos([]);
    setCreations([]);
    setSheetItems([]);
  };

  const handleChangeFormat = (format: PrintFormatSpec) => {
    updateProject({ ...activeProject, format, updatedAt: Date.now() });
  };

  const activeAccent =
    route === 'studio' || route === 'custom-studio'
      ? activeProject.accentColor
      : '#C4A574';

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#202020]">
      <Navbar
        activeRoute={route}
        onNavigate={handleNavigate}
        accentColor={activeAccent}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onSelectTheme={(theme) =>
              handleApplyTheme(theme, theme.layouts[0]?.id || '')
            }
            creations={creations}
            onLoadCreation={handleLoadCreation}
            onDeleteCreation={handleDeleteCreation}
          />
        )}

        {route === 'classic-booth' && (
          <ClassicBoothView
            photos={userPhotos}
            settings={settings}
            onAddPhotos={handleAddPhotos}
            onReplacePhotoAt={handleReplacePhotoAt}
            onReorderPhotos={handleReorderPhotos}
            onRemovePhoto={handleRemovePhoto}
            onProceedToStudio={() => handleNavigate('studio')}
            onSwitchMode={handleNavigate}
          />
        )}

        {route === 'live-booth' && (
          <LiveBoothView
            settings={settings}
            onSaveStillPhoto={async (photo, openStudio) => {
              await handleAddPhotos([photo]);
              if (openStudio) handleNavigate('studio');
            }}
            onSwitchMode={handleNavigate}
          />
        )}

        {route === 'themes' && (
          <ThemeGalleryView
            photos={studioPhotos}
            f1Rosters={f1Rosters}
            customAssetPhotos={customAssetPhotos}
            onUpdateF1Rosters={handleUpdateF1Rosters}
            onUpdateCustomAssetPhoto={handleUpdateCustomAssetPhoto}
            onApplyTheme={handleApplyTheme}
            onApplySongTheme={handleApplySongTheme}
            onOpenCustomStudio={() => handleNavigate('custom-studio')}
          />
        )}

        {(route === 'studio' || route === 'custom-studio') && (
          <PhotoEditorView
            project={activeProject}
            photos={studioPhotos}
            f1Rosters={f1Rosters}
            customAssetPhotos={customAssetPhotos}
            canUndo={history.past.length > 0}
            canRedo={history.future.length > 0}
            onUpdateProject={updateProject}
            onUpdateF1Rosters={handleUpdateF1Rosters}
            onUpdateCustomAssetPhoto={handleUpdateCustomAssetPhoto}
            onApplySongTheme={handleApplySongTheme}
            onUndo={() => setHistory((h) => undoHistory(h))}
            onRedo={() => setHistory((h) => redoHistory(h))}
            onResetProject={handleResetProject}
            onAddPhotos={handleAddPhotos}
            onSaveCreation={handleSaveCreation}
            onGoToExport={() => handleNavigate('export')}
            onSwitchToThemes={() => handleNavigate('themes')}
          />
        )}

        {route === 'export' && (
          <ExportCenterView
            project={activeProject}
            photos={studioPhotos}
            f1Rosters={f1Rosters}
            customAssetPhotos={customAssetPhotos}
            onChangeFormat={handleChangeFormat}
            onAddToPrintSheet={handleAddToPrintSheet}
            onOpenPrintSheet={() => handleNavigate('print-sheet')}
            onBackToStudio={() =>
              handleNavigate(activeProject.isCustomStudio ? 'custom-studio' : 'studio')
            }
          />
        )}

        {route === 'print-sheet' && (
          <PrintSheetView
            items={sheetItems}
            creations={creations}
            activeProject={activeProject}
            photos={studioPhotos}
            onAddItem={async (item) => {
              await savePrintSheetItem(item);
              setSheetItems((prev) => [...prev, item]);
            }}
            onUpdateItem={handleUpdateSheetItem}
            onDeleteItem={handleDeleteSheetItem}
          />
        )}

        {route === 'settings' && (
          <SettingsView
            settings={settings}
            photoCount={userPhotos.length}
            creationCount={creations.length}
            onUpdateSettings={handleUpdateSettings}
            onClearLocalData={handleClearLocalData}
            onResetWorkspace={handleResetProject}
          />
        )}
      </main>
    </div>
  );
}
