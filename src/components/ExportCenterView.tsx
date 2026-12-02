import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  FileImage,
  FileText,
  Grid,
  Printer,
} from 'lucide-react';
import {
  F1DriverProfile,
  PhotoAsset,
  PrintFormatSpec,
  PrintPresetId,
  PrintUnit,
  ProjectDocument,
} from '../types/snapspace';
import {
  exportProjectFile,
  renderProjectToCanvas,
  triggerBlobDownload,
} from '../utils/canvasRenderer';
import {
  PRINT_PRESETS,
  computePrintPixelDimensions,
} from '../utils/printMath';

interface ExportCenterViewProps {
  project: ProjectDocument;
  photos: PhotoAsset[];
  f1Rosters?: F1DriverProfile[];
  customAssetPhotos?: Record<string, string>;
  onChangeFormat: (format: PrintFormatSpec) => void;
  onAddToPrintSheet: (imageDataUrl: string, widthIn: number, heightIn: number, title: string) => Promise<void>;
  onOpenPrintSheet: () => void;
  onBackToStudio: () => void;
}

export const ExportCenterView: React.FC<ExportCenterViewProps> = ({
  project,
  photos,
  f1Rosters,
  customAssetPhotos,
  onChangeFormat,
  onAddToPrintSheet,
  onOpenPrintSheet,
  onBackToStudio,
}) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [renderError, setRenderError] = useState<string | null>(null);

  const [fileName, setFileName] = useState(
    project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'snapspace-print'
  );
  const [includeCutGuides, setIncludeCutGuides] = useState(false);
  const [bleedInches, setBleedInches] = useState(0);
  const [transparentBg, setTransparentBg] = useState(
    project.background.type === 'transparent'
  );
  const [exportingType, setExportingType] = useState<string | null>(null);
  const [sheetAdded, setSheetAdded] = useState(false);

  const dims = computePrintPixelDimensions(project.format);

  useEffect(() => {
    let cancelled = false;
    if (!dims.valid) {
      setPreviewUrl(null);
      setRenderError(dims.error || 'Invalid dimensions');
      return;
    }

    setPreviewLoading(true);
    setRenderError(null);
    renderProjectToCanvas(project, photos, {
      includeCutGuides,
      bleedInches,
      transparentBackground: transparentBg,
      maxPreviewDimension: 900,
      customAssetPhotos,
      f1Rosters,
    })
      .then(({ canvas }) => {
        if (cancelled) return;
        setPreviewUrl(canvas.toDataURL('image/png'));
      })
      .catch((err) => {
        if (cancelled) return;
        setRenderError(
          err instanceof Error ? err.message : 'Could not render print preview.'
        );
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [project, photos, includeCutGuides, bleedInches, transparentBg, dims.valid, dims.error, customAssetPhotos, f1Rosters]);

  const handleSelectPreset = (id: Exclude<PrintPresetId, 'custom'>) => {
    const p = PRINT_PRESETS[id];
    onChangeFormat({ ...p, dpi: project.format.dpi });
  };

  const handleDownload = async (type: 'png' | 'jpeg' | 'pdf') => {
    if (!dims.valid) return;
    setExportingType(type);
    setRenderError(null);
    try {
      const result = await exportProjectFile(project, photos, type, fileName, {
        includeCutGuides,
        bleedInches,
        transparentBackground: type === 'png' && transparentBg,
        customAssetPhotos,
        f1Rosters,
      });
      triggerBlobDownload(result.blob, result.filename);
    } catch (err) {
      setRenderError(
        err instanceof Error ? err.message : `Failed to export ${type.toUpperCase()}.`
      );
    } finally {
      setExportingType(null);
    }
  };

  const handleSendToSheet = async () => {
    if (!dims.valid) return;
    setExportingType('sheet');
    try {
      const { canvas } = await renderProjectToCanvas(project, photos, {
        maxPreviewDimension: 1800,
        customAssetPhotos,
        f1Rosters,
      });
      const dataUrl = canvas.toDataURL('image/png');
      await onAddToPrintSheet(
        dataUrl,
        dims.widthIn,
        dims.heightIn,
        project.name || 'Snapspace Print'
      );
      setSheetAdded(true);
      setTimeout(() => setSheetAdded(false), 2500);
    } catch (err) {
      setRenderError(err instanceof Error ? err.message : 'Failed to add to print sheet.');
    } finally {
      setExportingType(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1DB] pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToStudio}
            aria-label="Back to Studio"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E5E1DB] flex items-center justify-center text-[#202020]"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
              Print Export Center
            </h1>
            <p className="text-sm text-[#737373]">
              Render full-resolution 300 DPI files for home printers or photo print shops.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenPrintSheet}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#FAF8F5] inline-flex items-center gap-2"
        >
          <Grid className="w-4 h-4" />
          Open Print Sheet
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Print Preview Stage */}
        <div className="lg:col-span-6 p-6 rounded-2xl bg-[#EAE6DF]/60 border border-[#E5E1DB] flex flex-col items-center justify-center min-h-[420px] space-y-4">
          {renderError ? (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2 max-w-md">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{renderError}</span>
            </div>
          ) : previewUrl ? (
            <div className="relative max-h-[60vh] flex items-center justify-center">
              <img
                src={previewUrl}
                alt="High-resolution print render preview"
                className={`max-h-[58vh] max-w-full object-contain shadow-xl border border-black/10 ${
                  previewLoading ? 'opacity-60' : 'opacity-100'
                } transition-opacity`}
              />
            </div>
          ) : (
            <div className="text-xs text-[#737373]">Rendering print preview...</div>
          )}

          {dims.valid && (
            <div className="text-xs text-[#737373] tabular-nums text-center">
              Output: {dims.widthPx} × {dims.heightPx} px ·{' '}
              {dims.widthIn.toFixed(2)} × {dims.heightIn.toFixed(2)} in @{' '}
              {project.format.dpi} DPI
            </div>
          )}
        </div>

        {/* Export Configuration */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-white border border-[#E5E1DB] space-y-5">
          {/* Paper / Photo Size Presets */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-[#202020]">
              Print Format Preset
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {(
                ['strip-2x6', '3r', '4r', '5r', 'square-4x4', 'a4'] as const
              ).map((pid) => (
                <button
                  key={pid}
                  type="button"
                  onClick={() => handleSelectPreset(pid)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left transition-colors ${
                    project.format.id === pid
                      ? 'bg-[#202020] text-white border-[#202020]'
                      : 'bg-[#FAF8F5] text-[#202020] border-[#E5E1DB]'
                  }`}
                >
                  <div className="text-xs font-semibold">
                    {PRINT_PRESETS[pid].shortLabel}
                  </div>
                  <div className="text-[10px] opacity-75 tabular-nums">
                    {PRINT_PRESETS[pid].width} × {PRINT_PRESETS[pid].height}{' '}
                    {PRINT_PRESETS[pid].unit}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Size & DPI Controls */}
          <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <label className="text-xs text-[#737373] space-y-1">
                <span>Width</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  value={project.format.width}
                  onChange={(e) =>
                    onChangeFormat({
                      ...project.format,
                      id: 'custom',
                      label: 'Custom Size',
                      shortLabel: 'Custom',
                      width: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[40px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-xs text-[#202020] tabular-nums"
                />
              </label>
              <label className="text-xs text-[#737373] space-y-1">
                <span>Height</span>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  value={project.format.height}
                  onChange={(e) =>
                    onChangeFormat({
                      ...project.format,
                      id: 'custom',
                      label: 'Custom Size',
                      shortLabel: 'Custom',
                      height: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[40px] px-2.5 rounded-lg bg-white border border-[#E5E1DB] text-xs text-[#202020] tabular-nums"
                />
              </label>
              <label className="text-xs text-[#737373] space-y-1">
                <span>Unit</span>
                <select
                  value={project.format.unit}
                  onChange={(e) =>
                    onChangeFormat({
                      ...project.format,
                      id: 'custom',
                      label: 'Custom Size',
                      shortLabel: 'Custom',
                      unit: e.target.value as PrintUnit,
                    })
                  }
                  className="w-full min-h-[40px] px-2 rounded-lg bg-white border border-[#E5E1DB] text-xs text-[#202020]"
                >
                  <option value="in">Inches (in)</option>
                  <option value="cm">Centimeters (cm)</option>
                  <option value="mm">Millimeters (mm)</option>
                </select>
              </label>
            </div>

            <div className="space-y-1">
              <span className="text-xs text-[#737373]">Print Resolution (DPI)</span>
              <div className="grid grid-cols-3 gap-2">
                {[150, 300, 600].map((dpiVal) => (
                  <button
                    key={dpiVal}
                    type="button"
                    onClick={() => onChangeFormat({ ...project.format, dpi: dpiVal })}
                    className={`min-h-[38px] rounded-lg border text-xs font-semibold tabular-nums ${
                      project.format.dpi === dpiVal
                        ? 'bg-[#202020] text-white border-[#202020]'
                        : 'bg-white text-[#202020] border-[#E5E1DB]'
                    }`}
                  >
                    {dpiVal} DPI
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Print Options */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E1DB] text-xs font-medium text-[#202020] cursor-pointer">
              <input
                type="checkbox"
                checked={includeCutGuides}
                onChange={(e) => setIncludeCutGuides(e.target.checked)}
                className="accent-[#202020] w-4 h-4"
              />
              Cut Guides
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E1DB] text-xs font-medium text-[#202020] cursor-pointer">
              <input
                type="checkbox"
                checked={bleedInches > 0}
                onChange={(e) => setBleedInches(e.target.checked ? 0.125 : 0)}
                className="accent-[#202020] w-4 h-4"
              />
              0.125&quot; Bleed
            </label>
            <label className="flex items-center gap-2 p-2.5 rounded-xl border border-[#E5E1DB] text-xs font-medium text-[#202020] cursor-pointer">
              <input
                type="checkbox"
                checked={transparentBg}
                onChange={(e) => setTransparentBg(e.target.checked)}
                className="accent-[#202020] w-4 h-4"
              />
              Transparent PNG
            </label>
          </div>

          {/* File Name */}
          <label className="block space-y-1 text-xs font-semibold text-[#202020]">
            <span>File Name</span>
            <input
              type="text"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#FAF8F5] border border-[#E5E1DB] text-sm font-normal"
            />
          </label>

          {/* Download Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#E5E1DB]">
            <button
              type="button"
              disabled={!dims.valid || exportingType !== null}
              onClick={() => handleDownload('png')}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#202020] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              <FileImage className="w-4 h-4" />
              {exportingType === 'png' ? 'Rendering...' : 'Download PNG'}
            </button>
            <button
              type="button"
              disabled={!dims.valid || exportingType !== null}
              onClick={() => handleDownload('jpeg')}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#202020] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              {exportingType === 'jpeg' ? 'Rendering...' : 'Download JPEG'}
            </button>
            <button
              type="button"
              disabled={!dims.valid || exportingType !== null}
              onClick={() => handleDownload('pdf')}
              className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[#C4A574] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              <FileText className="w-4 h-4" />
              {exportingType === 'pdf' ? 'Rendering...' : 'Export PDF'}
            </button>
          </div>

          <button
            type="button"
            disabled={!dims.valid || exportingType !== null}
            onClick={handleSendToSheet}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F6F4F0] border border-[#E5E1DB] text-xs font-semibold text-[#202020] hover:bg-[#EAE6DF] inline-flex items-center justify-center gap-2"
          >
            {sheetAdded ? (
              <>
                <Check className="w-4 h-4 text-emerald-700" />
                Added to Print Sheet
              </>
            ) : (
              <>
                <Printer className="w-4 h-4" />
                Place Layout on A4 Print Sheet
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
