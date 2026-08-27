import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { organizePDFPages } from '../../lib/pdf/pdfOrganizeEngine';
import {
  RotateCw,
  Trash2,
  Copy,
  ArrowLeft,
  ArrowRight,
  LayoutGrid,
  Check,
} from 'lucide-react';

interface OrganizePageItem {
  id: string;
  originalIndex: number;
  rotation: number;
}

export const OrganizePdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<OrganizePageItem[]>([]);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const doc = await loadPDFDocument(selected);
      const initialPages: OrganizePageItem[] = Array.from(
        { length: doc.numPages },
        (_, i) => ({
          id: Math.random().toString(36).substring(2, 9),
          originalIndex: i,
          rotation: 0,
        })
      );
      setFile(selected);
      setPages(initialPages);
    } catch (err: any) {
      setErrorMessage('Could not load PDF document.');
      setStatus('error');
    }
  };

  const movePage = (index: number, direction: 'left' | 'right') => {
    const target = direction === 'left' ? index - 1 : index + 1;
    if (target < 0 || target >= pages.length) return;
    const newPages = [...pages];
    const temp = newPages[index];
    newPages[index] = newPages[target];
    newPages[target] = temp;
    setPages(newPages);
  };

  const rotatePage = (index: number) => {
    setPages((prev) =>
      prev.map((p, i) => (i === index ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    );
  };

  const deletePage = (index: number) => {
    if (pages.length <= 1) {
      alert('You must keep at least 1 page in the document.');
      return;
    }
    setPages((prev) => prev.filter((_, i) => i !== index));
  };

  const duplicatePage = (index: number) => {
    const pageToDup = pages[index];
    const newPage: OrganizePageItem = {
      id: Math.random().toString(36).substring(2, 9),
      originalIndex: pageToDup.originalIndex,
      rotation: pageToDup.rotation,
    };
    const newPages = [...pages];
    newPages.splice(index + 1, 0, newPage);
    setPages(newPages);
  };

  const handleSave = async () => {
    if (!file || pages.length === 0) return;
    setStatus('processing');
    try {
      const blob = await organizePDFPages(file, pages);
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to organize pages.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setPages([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Organizing & Rebuilding PDF..."
        indeterminate={true}
        message="Constructing page tree and applying rotations..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDF Organized Successfully!"
        filename="Taveve-Organized.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[{ label: 'Final Page Count', value: `${pages.length} pages` }]}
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
          title="Select a PDF to organize"
          subtitle="Reorder, rotate, duplicate, or delete pages visually."
        />
      ) : (
        <div className="space-y-6">
          {/* Header Info */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <span className="font-bold text-sm text-slate-800 dark:text-slate-200">
                {file.name}
              </span>
              <span className="text-xs text-slate-400 ml-2">({pages.length} pages)</span>
            </div>

            <button
              onClick={resetAll}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Change File
            </button>
          </div>

          {/* Grid of Pages */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {pages.map((p, index) => (
              <div
                key={p.id}
                className="group relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 flex flex-col shadow-sm hover:border-orange-500/50 transition"
              >
                <div className="flex items-center justify-between text-xs text-slate-400 font-mono mb-2">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Pos: #{index + 1}
                  </span>
                  <span className="text-[10px]">Orig: #{p.originalIndex + 1}</span>
                </div>

                <div className="w-full relative my-1">
                  <PDFThumbnail
                    file={file}
                    pageNumber={p.originalIndex + 1}
                    rotation={p.rotation}
                    scale={0.35}
                  />
                </div>

                {/* Page Controls Toolbar */}
                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-1 text-slate-500">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => movePage(index, 'left')}
                      disabled={index === 0}
                      title="Move Left"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => movePage(index, 'right')}
                      disabled={index === pages.length - 1}
                      title="Move Right"
                      className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => rotatePage(index)}
                      title="Rotate 90°"
                      className="p-1 rounded hover:bg-orange-50 dark:hover:bg-orange-950/40 hover:text-orange-500"
                    >
                      <RotateCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => duplicatePage(index)}
                      title="Duplicate Page"
                      className="p-1 rounded hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-500"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => deletePage(index)}
                      title="Delete Page"
                      className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Action CTA */}
          <div className="sticky bottom-6 p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Organized Structure:</div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {pages.length} Pages Ready
              </div>
            </div>

            <button
              onClick={handleSave}
              className="px-8 py-3.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Save Organized PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
