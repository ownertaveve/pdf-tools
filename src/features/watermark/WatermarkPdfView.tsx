import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { applyWatermark, WatermarkOptions, WatermarkPosition } from '../../lib/pdf/pdfEditEngine';
import { formatBytes } from '../../lib/files/memory';
import { Stamp, Sliders, Type, Image as ImageIcon } from 'lucide-react';

export const WatermarkPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [type, setType] = useState<'text' | 'image'>('text');
  const [watermarkText, setWatermarkText] = useState('CONFIDENTIAL');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [color, setColor] = useState('#F97316');
  const [opacity, setOpacity] = useState(0.35);
  const [rotation, setRotation] = useState(45);
  const [fontSize, setFontSize] = useState(45);
  const [position, setPosition] = useState<WatermarkPosition>('center');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const doc = await loadPDFDocument(selected);
      setFile(selected);
      setTotalPages(doc.numPages);
    } catch (err: any) {
      setErrorMessage('Could not load PDF document.');
      setStatus('error');
    }
  };

  const handleApplyWatermark = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const blob = await applyWatermark(file, {
        type,
        text: watermarkText,
        imageFile: imageFile || undefined,
        color,
        opacity,
        rotation,
        fontSize,
        position,
      });
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to apply watermark.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setTotalPages(0);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Applying Watermark to All Pages..."
        indeterminate={true}
        message="Stamping vector graphics and transparency overlays..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Watermark Applied Successfully!"
        filename="Taveve-Watermarked.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Watermark Content', value: type === 'text' ? watermarkText : 'Image Logo' },
          { label: 'Pages Watermarked', value: `${totalPages} pages` },
        ]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8">
      {!file ? (
        <FileDropzone
          onFilesSelected={handleFile}
          multiple={false}
          accept={{ 'application/pdf': ['.pdf'] }}
          title="Select a PDF to watermark"
          subtitle="Add customizable text stamps or logo images to all pages."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Preview */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {totalPages} pages • {formatBytes(file.size)}
              </p>
            </div>

            <div className="max-w-[200px] mx-auto py-2">
              <PDFThumbnail file={file} pageNumber={1} scale={0.35} />
              <div className="text-[11px] text-center text-slate-400 mt-1">Page 1 of {totalPages}</div>
            </div>

            <button
              onClick={resetAll}
              className="w-full py-2 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
            >
              Choose Another PDF
            </button>
          </div>

          {/* Right Settings */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sliders className="w-4 h-4 text-orange-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Watermark Options
              </h3>
            </div>

            {/* Type selector */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('text')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                  type === 'text'
                    ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Text Stamp</span>
              </button>

              <button
                type="button"
                onClick={() => setType('image')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 text-xs font-bold transition ${
                  type === 'image'
                    ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Image Logo</span>
              </button>
            </div>

            {/* Text Input */}
            {type === 'text' ? (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Watermark Text
                  </label>
                  <input
                    type="text"
                    value={watermarkText}
                    onChange={(e) => setWatermarkText(e.target.value)}
                    placeholder="e.g. CONFIDENTIAL, DRAFT, SAMPLE"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Color
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={color}
                        onChange={(e) => setColor(e.target.value)}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <span className="text-xs font-mono uppercase text-slate-500">{color}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Font Size ({fontSize}px)
                    </label>
                    <input
                      type="range"
                      min={20}
                      max={90}
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
                      className="w-full accent-orange-500"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Select Logo Image (PNG / JPG)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg"
                  onChange={(e) => {
                    if (e.target.files?.[0]) setImageFile(e.target.files[0]);
                  }}
                  className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-orange-50 dark:file:bg-orange-950/50 file:text-orange-600 dark:file:text-orange-400 hover:file:bg-orange-100"
                />
              </div>
            )}

            {/* Position & Opacity */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Position
                </label>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as WatermarkPosition)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                >
                  <option value="center">Center</option>
                  <option value="tiled">Tiled Across Page</option>
                  <option value="top-left">Top Left</option>
                  <option value="top-right">Top Right</option>
                  <option value="bottom-left">Bottom Left</option>
                  <option value="bottom-right">Bottom Right</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Opacity ({Math.round(opacity * 100)}%)
                </label>
                <input
                  type="range"
                  min={0.05}
                  max={1.0}
                  step={0.05}
                  value={opacity}
                  onChange={(e) => setOpacity(parseFloat(e.target.value))}
                  className="w-full accent-orange-500 mt-2"
                />
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleApplyWatermark}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <Stamp className="w-4 h-4" />
                <span>Apply Watermark</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
