import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { cropPdfPages } from '../../lib/pdf/pdfEditEngine';
import { formatBytes } from '../../lib/files/memory';
import { Crop, Sliders } from 'lucide-react';

export const CropPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [top, setTop] = useState<number>(5);
  const [bottom, setBottom] = useState<number>(5);
  const [left, setLeft] = useState<number>(5);
  const [right, setRight] = useState<number>(5);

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

  const handleCrop = async () => {
    if (!file) return;
    if (left + right >= 90 || top + bottom >= 90) {
      setErrorMessage('Crop margins are too large. Document would have no remaining area.');
      setStatus('error');
      return;
    }

    setStatus('processing');
    try {
      const blob = await cropPdfPages(file, { top, bottom, left, right });
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to crop PDF.');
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
        stage="Cropping PDF Document..."
        indeterminate={true}
        message="Recalculating CropBox and MediaBox parameters across pages..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDF Cropped Successfully!"
        filename="Taveve-Cropped.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Cropped Pages', value: `${totalPages} pages` },
          { label: 'Margins Trimmed', value: `T:${top}% B:${bottom}% L:${left}% R:${right}%` },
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
          title="Select a PDF to crop"
          subtitle="Trim unwanted white margins or header/footer areas across all pages."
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

            <div className="relative max-w-[200px] mx-auto py-2">
              <PDFThumbnail file={file} pageNumber={1} scale={0.35} />
              {/* Visual Crop Overlay Lines */}
              <div
                className="absolute border border-dashed border-orange-500 pointer-events-none rounded transition-all"
                style={{
                  top: `${8 + top * 0.8}%`,
                  bottom: `${8 + bottom * 0.8}%`,
                  left: `${left * 0.8}%`,
                  right: `${right * 0.8}%`,
                }}
              />
              <div className="text-[11px] text-center text-slate-400 mt-1">Page 1 Preview with Crop Line</div>
            </div>

            <button
              onClick={resetAll}
              className="w-full py-2 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
            >
              Choose Another PDF
            </button>
          </div>

          {/* Right Crop Settings */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Sliders className="w-4 h-4 text-orange-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Crop Margins (% to trim)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Top Margin</span>
                  <span className="text-orange-500 font-mono">{top}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={top}
                  onChange={(e) => setTop(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Bottom Margin</span>
                  <span className="text-orange-500 font-mono">{bottom}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={bottom}
                  onChange={(e) => setBottom(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Left Margin</span>
                  <span className="text-orange-500 font-mono">{left}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={left}
                  onChange={(e) => setLeft(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Right Margin</span>
                  <span className="text-orange-500 font-mono">{right}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={40}
                  value={right}
                  onChange={(e) => setRight(parseInt(e.target.value, 10))}
                  className="w-full accent-orange-500"
                />
              </div>
            </div>

            {/* Quick presets */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Quick Presets
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'No Trim (0%)', t: 0, b: 0, l: 0, r: 0 },
                  { label: 'Light Trim (5%)', t: 5, b: 5, l: 5, r: 5 },
                  { label: 'Medium Trim (10%)', t: 10, b: 10, l: 10, r: 10 },
                  { label: 'Header Only (12%)', t: 12, b: 0, l: 0, r: 0 },
                ].map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setTop(preset.t);
                      setBottom(preset.b);
                      setLeft(preset.l);
                      setRight(preset.r);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleCrop}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <Crop className="w-4 h-4" />
                <span>Crop Document</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
