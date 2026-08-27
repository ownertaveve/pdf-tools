import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { convertPdfToImages, OutputImageFormat } from '../../lib/pdf/pdfToImageEngine';
import { formatBytes } from '../../lib/files/memory';
import { Images, Sparkles, Sliders } from 'lucide-react';

interface PdfToImageViewProps {
  defaultFormat: OutputImageFormat;
}

export const PdfToImageView: React.FC<PdfToImageViewProps> = ({ defaultFormat }) => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [format, setFormat] = useState<OutputImageFormat>(defaultFormat);
  const [resolutionScale, setResolutionScale] = useState<number>(2.0); // 2x = 144 DPI high res

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [result, setResult] = useState<{ blob: Blob; filename: string; isZip: boolean } | null>(null);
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

  const handleConvert = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const res = await convertPdfToImages(
        file,
        {
          format,
          scale: resolutionScale,
          quality: 0.9,
        },
        (current, total) => {
          setProgress({
            current,
            total,
            percentage: Math.round((current / total) * 100),
          });
        }
      );
      setResult(res);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to convert PDF to images.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setTotalPages(0);
    setStatus('idle');
    setResult(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage={`Converting PDF to ${format.toUpperCase()}...`}
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message="Rasterizing PDF vector canvas directly into high-res images..."
      />
    );
  }

  if (status === 'success' && result) {
    return (
      <ResultCard
        title={`PDF Converted to ${format.toUpperCase()}!`}
        filename={result.filename}
        blob={result.blob}
        primaryActionLabel={result.isZip ? 'Download ZIP Package' : `Download ${format.toUpperCase()} Image`}
        onReset={resetAll}
        details={[
          { label: 'Pages Rendered', value: `${totalPages} pages` },
          { label: 'Image Format', value: format.toUpperCase() },
          { label: 'Output Type', value: result.isZip ? 'ZIP Archive' : 'Single Image' },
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
          title={`Select a PDF to convert to ${defaultFormat.toUpperCase()}`}
          subtitle="Extract high-resolution image files from each page."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Summary */}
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
                Image Extraction Settings
              </h3>
            </div>

            {/* Format choice */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Image Format
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'jpg', label: 'JPG', desc: 'Standard Photo' },
                  { id: 'png', label: 'PNG', desc: 'Lossless & Sharp' },
                  { id: 'webp', label: 'WebP', desc: 'Lightweight Web' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormat(item.id as OutputImageFormat)}
                    className={`p-3 rounded-xl border text-left transition ${
                      format === item.id
                        ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Resolution scale */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Image Resolution / DPI
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { scale: 1.0, label: 'Standard (72 DPI)', desc: 'Fast & Smaller' },
                  { scale: 2.0, label: 'High (144 DPI)', desc: 'Crisp & Clear' },
                  { scale: 3.0, label: 'Ultra (216 DPI)', desc: 'Print Quality' },
                ].map((item) => (
                  <button
                    key={item.scale}
                    type="button"
                    onClick={() => setResolutionScale(item.scale)}
                    className={`p-3 rounded-xl border text-left transition ${
                      resolutionScale === item.scale
                        ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="font-bold text-xs text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{item.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400">
              Converting {totalPages} pages will generate individual {format.toUpperCase()} images. If there are multiple pages, they will be bundled in a single ZIP file.
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleConvert}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <Sparkles className="w-4 h-4" />
                <span>Convert PDF to {format.toUpperCase()}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
