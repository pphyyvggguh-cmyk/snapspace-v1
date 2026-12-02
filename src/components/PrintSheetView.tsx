import React, { useEffect, useState } from 'react';
import {
  Copy,
  Download,
  FileText,
  Grid,
  Plus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import {
  PhotoAsset,
  PrintFormatSpec,
  PrintSheetItem,
  PrintUnit,
  ProjectDocument,
  SavedCreation,
} from '../types/snapspace';
import {
  exportPrintSheetPdf,
  renderPrintSheetCanvas,
  renderProjectToCanvas,
  triggerBlobDownload,
} from '../utils/canvasRenderer';
import { PRINT_PRESETS, computePrintPixelDimensions } from '../utils/printMath';
import { uid } from '../utils/projectFactory';

interface PrintSheetViewProps {
  items: PrintSheetItem[];
  creations: SavedCreation[];
  activeProject: ProjectDocument;
  photos: PhotoAsset[];
  onAddItem: (item: PrintSheetItem) => Promise<void>;
  onUpdateItem: (item: PrintSheetItem) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

export const PrintSheetView: React.FC<PrintSheetViewProps> = ({
  items,
  creations,
  activeProject,
  photos,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}) => {
  const [sheetSpec, setSheetSpec] = useState<PrintFormatSpec>({
    ...PRINT_PRESETS.a4,
    dpi: 300,
  });
  const [showCutLines, setShowCutLines] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id || null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const dims = computePrintPixelDimensions(sheetSpec);
  const selectedItem = items.find((i) => i.id === selectedId) || null;

  useEffect(() => {
    let cancelled = false;
    if (!dims.valid) return;
    renderPrintSheetCanvas(sheetSpec, items, showCutLines, 900)
      .then((canvas) => {
        if (!cancelled) setPreviewUrl(canvas.toDataURL('image/png'));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sheetSpec, items, showCutLines, dims.valid]);

  const handleAddActiveProject = async () => {
    const pDims = computePrintPixelDimensions(activeProject.format);
    if (!pDims.valid) return;
    const { canvas } = await renderProjectToCanvas(activeProject, photos, {
      maxPreviewDimension: 1800,
    });
    const nextItem: PrintSheetItem = {
      id: uid('sheet'),
      creationId: activeProject.id,
      title: activeProject.name,
      imageDataUrl: canvas.toDataURL('image/png'),
      widthIn: pDims.widthIn,
      heightIn: pDims.heightIn,
      xIn: 0.4 + (items.length % 3) * 2.3,
      yIn: 0.4 + Math.floor(items.length / 3) * 3.2,
      scale: 1,
      rotation: 0,
    };
    await onAddItem(nextItem);
    setSelectedId(nextItem.id);
  };

  const handleAddCreation = async (c: SavedCreation) => {
    const nextItem: PrintSheetItem = {
      id: uid('sheet'),
      creationId: c.id,
      title: c.title,
      imageDataUrl: c.thumbnailDataUrl,
      widthIn: c.widthIn,
      heightIn: c.heightIn,
      xIn: 0.4 + (items.length % 3) * 2.3,
      yIn: 0.4 + Math.floor(items.length / 3) * 3.2,
      scale: 1,
      rotation: 0,
    };
    await onAddItem(nextItem);
    setSelectedId(nextItem.id);
  };

  const handleAutoArrange = async () => {
    let curX = 0.35;
    let curY = 0.35;
    let rowMaxH = 0;
    for (const item of items) {
      const w = item.widthIn * item.scale;
      const h = item.heightIn * item.scale;
      if (curX + w > dims.widthIn - 0.25) {
        curX = 0.35;
        curY += rowMaxH + 0.25;
        rowMaxH = 0;
      }
      await onUpdateItem({ ...item, xIn: Number(curX.toFixed(2)), yIn: Number(curY.toFixed(2)) });
      curX += w + 0.25;
      rowMaxH = Math.max(rowMaxH, h);
    }
  };

  const handleExportPdf = async () => {
    setExporting(true);
    try {
      const { blob, filename } = await exportPrintSheetPdf(
        sheetSpec,
        items,
        showCutLines,
        'snapspace-print-sheet'
      );
      triggerBlobDownload(blob, filename);
    } finally {
      setExporting(false);
    }
  };

  const handleExportPng = async () => {
    setExporting(true);
    try {
      const canvas = await renderPrintSheetCanvas(sheetSpec, items, showCutLines);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG failed'))), 'image/png')
      );
      triggerBlobDownload(blob, 'snapspace-print-sheet.png');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-8 pt-4 md:pt-8 pb-24 md:pb-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E1DB] pb-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-[#202020]">
            Print Sheet Collage
          </h1>
          <p className="text-sm text-[#737373]">
            Combine multiple photo strips or 4R layouts onto a single A4 or custom paper sheet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleAutoArrange}
            disabled={items.length === 0}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Grid className="w-4 h-4" />
            Auto-Tile
          </button>
          <button
            type="button"
            onClick={handleExportPng}
            disabled={items.length === 0 || exporting}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E5E1DB] text-xs font-semibold text-[#202020] disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Sheet PNG
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            disabled={items.length === 0 || exporting}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#202020] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            {exporting ? 'Exporting...' : 'Export Sheet PDF'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sheet Preview */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#EAE6DF]/60 border border-[#E5E1DB] flex flex-col items-center justify-center min-h-[440px]">
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Print sheet layout preview"
              className="max-h-[62vh] max-w-full object-contain shadow-xl border border-black/10 bg-white"
            />
          ) : (
            <div className="text-xs text-[#737373]">Loading sheet...</div>
          )}
          <p className="mt-3 text-xs text-[#737373] tabular-nums">
            Sheet: {sheetSpec.width} × {sheetSpec.height} {sheetSpec.unit} ({dims.widthPx} ×{' '}
            {dims.heightPx} px)
          </p>
        </div>

        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-2xl bg-white border border-[#E5E1DB] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#202020]">
                Paper Size
              </span>
              <label className="flex items-center gap-2 text-xs font-medium text-[#202020] cursor-pointer">
                <input
                  type="checkbox"
                  checked={showCutLines}
                  onChange={(e) => setShowCutLines(e.target.checked)}
                  className="accent-[#202020]"
                />
                Dashed Cut Lines
              </label>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSheetSpec({ ...PRINT_PRESETS.a4, dpi: 300 })}
                className={`min-h-[38px] rounded-lg border text-xs font-semibold ${
                  sheetSpec.id === 'a4'
                    ? 'bg-[#202020] text-white border-[#202020]'
                    : 'bg-[#FAF8F5] border-[#E5E1DB]'
                }`}
              >
                A4 (21×29.7cm)
              </button>
              <button
                type="button"
                onClick={() =>
                  setSheetSpec({
                    id: 'custom',
                    label: 'Letter',
                    shortLabel: 'Letter',
                    width: 8.5,
                    height: 11,
                    unit: 'in',
                    dpi: 300,
                  })
                }
                className={`min-h-[38px] rounded-lg border text-xs font-semibold ${
                  sheetSpec.width === 8.5 && sheetSpec.unit === 'in'
                    ? 'bg-[#202020] text-white border-[#202020]'
                    : 'bg-[#FAF8F5] border-[#E5E1DB]'
                }`}
              >
                Letter (8.5×11&quot;)
              </button>
              <button
                type="button"
                onClick={() => setSheetSpec({ ...PRINT_PRESETS['5r'], dpi: 300 })}
                className={`min-h-[38px] rounded-lg border text-xs font-semibold ${
                  sheetSpec.id === '5r'
                    ? 'bg-[#202020] text-white border-[#202020]'
                    : 'bg-[#FAF8F5] border-[#E5E1DB]'
                }`}
              >
                5R (5×7&quot;)
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <label className="text-[11px] text-[#737373]">
                Width
                <input
                  type="number"
                  step="0.1"
                  value={sheetSpec.width}
                  onChange={(e) =>
                    setSheetSpec({
                      ...sheetSpec,
                      id: 'custom',
                      width: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full min-h-[36px] px-2 rounded-lg border border-[#E5E1DB] text-xs text-[#202020]"
                />
              </label>
              <label className="text-[11px] text-[#737373]">
                Height
                <input
                  type="number"
                  step="0.1"
                  value={sheetSpec.height}
                  onChange={(e) =>
                    setSheetSpec({
                      ...sheetSpec,
                      id: 'custom',
                      height: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full min-h-[36px] px-2 rounded-lg border border-[#E5E1DB] text-xs text-[#202020]"
                />
              </label>
              <label className="text-[11px] text-[#737373]">
                Unit
                <select
                  value={sheetSpec.unit}
                  onChange={(e) =>
                    setSheetSpec({
                      ...sheetSpec,
                      id: 'custom',
                      unit: e.target.value as PrintUnit,
                    })
                  }
                  className="mt-1 w-full min-h-[36px] px-2 rounded-lg border border-[#E5E1DB] text-xs text-[#202020]"
                >
                  <option value="cm">cm</option>
                  <option value="in">in</option>
                  <option value="mm">mm</option>
                </select>
              </label>
            </div>
          </div>

          {/* Add Layouts */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5E1DB] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#202020]">
                Add Layouts to Sheet
              </span>
              <button
                type="button"
                onClick={handleAddActiveProject}
                className="min-h-[38px] px-3 rounded-lg bg-[#202020] text-white text-xs font-semibold inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Current Studio
              </button>
            </div>

            {creations.length > 0 && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                {creations.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleAddCreation(c)}
                    className="shrink-0 w-16 text-left space-y-1"
                  >
                    <div className="h-20 rounded-lg border border-[#E5E1DB] bg-[#FAF8F5] overflow-hidden p-1">
                      <img
                        src={c.thumbnailDataUrl}
                        alt={c.title}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="text-[10px] text-[#737373] truncate">
                      + {c.title}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Sheet Items List & Selected Item Controls */}
          <div className="p-4 rounded-2xl bg-white border border-[#E5E1DB] space-y-3">
            <span className="text-xs font-semibold text-[#202020]">
              Placed Items ({items.length})
            </span>

            {items.length === 0 ? (
              <p className="text-xs text-[#737373]">
                Tap &ldquo;Current Studio&rdquo; above to place your first layout onto the sheet.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {items.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between p-2 rounded-xl border text-xs ${
                      selectedId === item.id
                        ? 'border-[#202020] bg-[#FAF8F5]'
                        : 'border-[#E5E1DB]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedId(item.id)}
                      className="flex-1 text-left font-medium truncate"
                    >
                      #{idx + 1} · {item.title} ({(item.widthIn * item.scale).toFixed(1)}×
                      {(item.heightIn * item.scale).toFixed(1)}&quot;)
                    </button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          onAddItem({
                            ...item,
                            id: uid('sheet'),
                            xIn: Math.min(dims.widthIn - 1, item.xIn + 0.5),
                            yIn: Math.min(dims.heightIn - 1, item.yIn + 0.5),
                          })
                        }
                        aria-label={`Duplicate ${item.title}`}
                        className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded hover:bg-[#EAE6DF]"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {selectedItem && (
              <div className="pt-2 border-t border-[#E5E1DB] space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <label className="text-xs text-[#737373] space-y-1">
                    <span>X Position ({selectedItem.xIn.toFixed(2)}&quot;)</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, dims.widthIn - 1)}
                      step={0.1}
                      value={selectedItem.xIn}
                      onChange={(e) =>
                        onUpdateItem({ ...selectedItem, xIn: Number(e.target.value) })
                      }
                      className="w-full accent-[#202020]"
                    />
                  </label>
                  <label className="text-xs text-[#737373] space-y-1">
                    <span>Y Position ({selectedItem.yIn.toFixed(2)}&quot;)</span>
                    <input
                      type="range"
                      min={0}
                      max={Math.max(1, dims.heightIn - 1)}
                      step={0.1}
                      value={selectedItem.yIn}
                      onChange={(e) =>
                        onUpdateItem({ ...selectedItem, yIn: Number(e.target.value) })
                      }
                      className="w-full accent-[#202020]"
                    />
                  </label>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex-1 text-xs text-[#737373] space-y-1">
                    <span>Scale ({selectedItem.scale.toFixed(2)}× · Exact = 1.00×)</span>
                    <input
                      type="range"
                      min={0.4}
                      max={1.8}
                      step={0.05}
                      value={selectedItem.scale}
                      onChange={(e) =>
                        onUpdateItem({ ...selectedItem, scale: Number(e.target.value) })
                      }
                      className="w-full accent-[#202020]"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateItem({ ...selectedItem, scale: 1 })
                    }
                    className="min-h-[36px] px-2.5 rounded-lg border border-[#E5E1DB] text-xs font-semibold"
                  >
                    1:1
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateItem({
                        ...selectedItem,
                        rotation: (selectedItem.rotation + 90) % 360,
                      })
                    }
                    aria-label="Rotate item 90 degrees"
                    className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E5E1DB] flex items-center justify-center"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
