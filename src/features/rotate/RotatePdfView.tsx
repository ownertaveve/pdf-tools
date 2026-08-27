import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { rotatePDFPages } from '../../lib/pdf/pdfOrganizeEngine';
import { RotateCw, RotateCcw, RefreshCw, FileText } from 'lucide-react';

export const RotatePdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [rotations, setRotations] = useState<Record<number, number>>({}); // index -> added angle (0, 90, 180, 270)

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
      setRotations({});
    } catch (err: any) {
      setErrorMessage('Could not load PDF document.');
      setStatus('error');
    }
  };

  const rotateSingle = (pageIndex: number, delta: number) => {
    setRotations((prev) => {
      const current = prev[pageIndex] || 0;
      const next = (current + delta + 360) % 360;
      return { ...prev, [pageIndex]: next };
    });
  };

  const rotateAll = (delta: number) => {
    const next: Record<number, number> = {};
    for (let i = 0; i < totalPages; i++) {
      const current = rotations[i] || 0;
      next[i] = (current + delta + 360) % 360;
    }
    setRotations(next);
  };

  const handleSave = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const blob = await rotatePDFPages(file, rotations);
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to rotate PDF.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setTotalPages(0);
    setRotations({});
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Rotating PDF Pages..."
        indeterminate={true}
        message="Updating rotation matrices across document..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDF Rotated Successfully!"
        filename="Taveve-Rotated.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[{ label: 'Total Pages', value: `${totalPages} pages` }]}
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
          title="Select a PDF to rotate"
          subtitle="Rotate all pages or specific individual pages."
        />
      ) : (
        <div className="space-y-6">
          {/* Top Controls Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                {file.name}
              </span>
              <span className="text-xs text-slate-400 ml-2">({totalPages} pages)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Rotate All Right (+90°)</span>
              </button>

              <button
                onClick={() => rotateAll(-90)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Rotate All Left (-90°)</span>
              </button>

              <button
                onClick={resetAll}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition ml-2"
              >
                Change File
              </button>
            </div>
          </div>

          {/* Grid of Pages */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: totalPages }, (_, i) => {
              const rot = rotations[i] || 0;
              return (
                <div
                  key={i}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-col items-center shadow-sm"
                >
                  <div className="w-full relative">
                    <PDFThumbnail file={file} pageNumber={i + 1} rotation={rot} scale={0.3} />
                  </div>

                  <div className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Page {i + 1} {rot > 0 && <span className="text-orange-500 font-mono">({rot}°)</span>}
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <button
                      onClick={() => rotateSingle(i, -90)}
                      title="Rotate Left -90°"
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-500 text-slate-600 dark:text-slate-300 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => rotateSingle(i, 90)}
                      title="Rotate Right +90°"
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-500 text-slate-600 dark:text-slate-300 transition"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Action CTA */}
          <div className="sticky bottom-6 p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Ready to save:</div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {Object.values(rotations).filter((r) => r > 0).length} pages modified
              </div>
            </div>

            <button
              onClick={handleSave}
              className="px-8 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Apply Rotations & Download</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
