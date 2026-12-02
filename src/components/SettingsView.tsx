import React, { useEffect, useState } from 'react';
import { HardDrive, RotateCcw, ShieldCheck, Trash2 } from 'lucide-react';
import { AppSettings } from '../types/snapspace';
import { estimateStorageUsage } from '../utils/storage';

interface SettingsViewProps {
  settings: AppSettings;
  photoCount: number;
  creationCount: number;
  onUpdateSettings: (next: AppSettings) => void;
  onClearLocalData: () => Promise<void>;
  onResetWorkspace: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  photoCount,
  creationCount,
  onUpdateSettings,
  onClearLocalData,
  onResetWorkspace,
}) => {
  const [storageInfo, setStorageInfo] = useState<{
    usedMB: number;
    quotaMB: number;
    supported: boolean;
  }>({ usedMB: 0, quotaMB: 0, supported: false });
  const [confirmClear, setConfirmClear] = useState(false);
  const [clearedNotice, setClearedNotice] = useState(false);

  useEffect(() => {
    estimateStorageUsage().then(setStorageInfo);
  }, [photoCount, creationCount]);

  const handleConfirmClear = async () => {
    await onClearLocalData();
    setConfirmClear(false);
    setClearedNotice(true);
    estimateStorageUsage().then(setStorageInfo);
    setTimeout(() => setClearedNotice(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      <div className="border-b border-[#E5E1DB] pb-4">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
          Settings &amp; Privacy
        </h1>
        <p className="text-sm text-[#737373]">
          Configure camera defaults, export DPI, and local browser storage.
        </p>
      </div>

      {/* Camera Settings */}
      <section className="p-5 rounded-2xl bg-white border border-[#E5E1DB] space-y-4">
        <h2 className="font-display text-lg font-bold text-[#202020]">
          Camera &amp; Booth Defaults
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#737373]">
              Preferred Lens
            </span>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#F6F4F0] rounded-xl">
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, preferredFacing: 'user' })
                }
                className={`min-h-[40px] rounded-lg text-xs font-semibold ${
                  settings.preferredFacing === 'user'
                    ? 'bg-white text-[#202020] shadow-sm'
                    : 'text-[#737373]'
                }`}
              >
                Front Camera
              </button>
              <button
                type="button"
                onClick={() =>
                  onUpdateSettings({ ...settings, preferredFacing: 'environment' })
                }
                className={`min-h-[40px] rounded-lg text-xs font-semibold ${
                  settings.preferredFacing === 'environment'
                    ? 'bg-white text-[#202020] shadow-sm'
                    : 'text-[#737373]'
                }`}
              >
                Rear Camera
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#737373]">
              Default Countdown Timer
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F6F4F0] rounded-xl">
              {([3, 5, 10] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, defaultTimer: t })}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums ${
                    settings.defaultTimer === t
                      ? 'bg-white text-[#202020] shadow-sm'
                      : 'text-[#737373]'
                  }`}
                >
                  {t}s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#737373]">
              Live Booth Default Duration
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F6F4F0] rounded-xl">
              {([2, 3, 5] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...settings, defaultLiveDuration: d })
                  }
                  className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums ${
                    settings.defaultLiveDuration === d
                      ? 'bg-white text-[#202020] shadow-sm'
                      : 'text-[#737373]'
                  }`}
                >
                  {d}s
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-medium text-[#737373]">
              Default Print Export DPI
            </span>
            <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#F6F4F0] rounded-xl">
              {([150, 300, 600] as const).map((dpi) => (
                <button
                  key={dpi}
                  type="button"
                  onClick={() => onUpdateSettings({ ...settings, defaultDpi: dpi })}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold tabular-nums ${
                    settings.defaultDpi === dpi
                      ? 'bg-white text-[#202020] shadow-sm'
                      : 'text-[#737373]'
                  }`}
                >
                  {dpi}
                </button>
              ))}
            </div>
          </div>
        </div>

        <label className="flex items-center justify-between pt-2 border-t border-[#E5E1DB] cursor-pointer min-h-[44px]">
          <span className="text-sm font-medium text-[#202020]">
            Mirror front camera preview &amp; captures
          </span>
          <input
            type="checkbox"
            checked={settings.mirrorFrontCamera}
            onChange={(e) =>
              onUpdateSettings({ ...settings, mirrorFrontCamera: e.target.checked })
            }
            className="w-5 h-5 accent-[#202020]"
          />
        </label>
      </section>

      {/* Local Storage & Reset */}
      <section className="p-5 rounded-2xl bg-white border border-[#E5E1DB] space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-[#737373]" />
            <h2 className="font-display text-lg font-bold text-[#202020]">
              Local Storage
            </h2>
          </div>
          {storageInfo.supported && (
            <span className="text-xs text-[#737373] tabular-nums">
              {storageInfo.usedMB} MB used
            </span>
          )}
        </div>

        <p className="text-xs text-[#737373]">
          Currently storing {photoCount} session photos and {creationCount} saved creations locally in IndexedDB.
        </p>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onResetWorkspace}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Active Editor Layout
          </button>

          {!confirmClear ? (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 inline-flex items-center gap-1.5"
            >
              <Trash2 className="w-4 h-4" />
              Clear Saved Photos &amp; Creations
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                Confirm Delete All Local Data
              </button>
              <button
                type="button"
                onClick={() => setConfirmClear(false)}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold"
              >
                Cancel
              </button>
            </div>
          )}
        </div>

        {clearedNotice && (
          <p className="text-xs font-medium text-emerald-700">
            All locally stored photos, creations, and print sheets have been cleared.
          </p>
        )}
      </section>

      {/* Privacy Explainer */}
      <section className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-2">
        <div className="flex items-center gap-2 text-[#202020]">
          <ShieldCheck className="w-4 h-4" />
          <h2 className="font-display text-base font-bold">
            Local-First Privacy
          </h2>
        </div>
        <p className="text-xs text-[#737373] leading-relaxed">
          SNAPSPACE processes all camera feeds, filters, motion clips, and print exports directly inside your browser. Your photos are never automatically uploaded to any server, and camera permissions are only requested when you enter Classic Booth or Live Booth and choose to enable the camera.
        </p>
      </section>
    </div>
  );
};
