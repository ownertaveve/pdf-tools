import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { removePDFPages } from '../../lib/pdf/pdfOrganizeEngine';
import { Trash2, CheckSquare, Square, FileText } from 'lucide-react';

export const RemovePagesView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [selectedPages, setSelectedPages] = useState<number[]>([]); // 0-indexed pages to REMOVE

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
      setSelectedPages([]);
    } catch (err: any) {
      setErrorMessage('Could not load PDF document.');
      setStatus('error');
    }
  };

  const togglePage = (pageIndex: number) => {
    setSelectedPages((prev) =>
      prev.includes(pageIndex) ? prev.filter((p) => p !== pageIndex) : [...prev, pageIndex]
    );
  };

  const handleSelectAll = () => {
    if (selectedPages.length === totalPages) {
      setSelectedPages([]);
    } else {
      // Select all but keep at least 1 unchecked or select all
      setSelectedPages(Array.from({ length: totalPages }, (_, i) => i));
    }
  };

  const handleRemove = async () => {
    if (!file) return;
    if (selectedPages.length >= totalPages) {
      setErrorMessage('You cannot remove all pages from the document. At least one page must remain.');
      setStatus('error');
      return;
    }
    if (selectedPages.length === 0) {
      setErrorMessage('Please select at least one page to remove.');
      setStatus('error');
      return;
    }

    setStatus('processing');
    try {
      const blob = await removePDFPages(file, selectedPages);
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to remove pages.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setTotalPages(0);
    setSelectedPages([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Removing Selected Pages..."
        indeterminate={true}
        message="Deleting page trees and restructuring PDF document..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Pages Removed Successfully!"
        filename="Taveve-Removed-Pages.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Original Pages', value: `${totalPages} pages` },
          { label: 'Pages Removed', value: `${selectedPages.length} removed` },
          { label: 'Remaining Pages', value: `${totalPages - selectedPages.length} pages` },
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
          title="Select a PDF to remove pages from"
          subtitle="Click unwanted pages to mark them for deletion."
        />
      ) : (
        <div className="space-y-6">
          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate max-w-xs sm:max-w-md">
                {file.name}
              </span>
              <span className="text-xs text-slate-400">({totalPages} pages)</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                {selectedPages.length === totalPages ? 'Deselect All' : 'Select All'}
              </button>

              <button
                onClick={resetAll}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Change File
              </button>
            </div>
          </div>

          {/* Grid of Pages */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {Array.from({ length: totalPages }, (_, i) => {
              const isSelected = selectedPages.includes(i);
              return (
                <div
                  key={i}
                  onClick={() => togglePage(i)}
                  className={`group relative rounded-xl border-2 cursor-pointer transition p-2 flex flex-col items-center select-none ${
                    isSelected
                      ? 'border-red-500 bg-red-500/10 ring-2 ring-red-500/20'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {/* Delete indicator badge */}
                  <div
                    className={`absolute top-3 right-3 z-10 w-6 h-6 rounded-full flex items-center justify-center transition shadow-md ${
                      isSelected
                        ? 'bg-red-500 text-white'
                        : 'bg-white/80 dark:bg-slate-800 text-slate-400 group-hover:text-red-500 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </div>

                  <div className="w-full relative">
                    <PDFThumbnail file={file} pageNumber={i + 1} scale={0.3} />
                    {isSelected && (
                      <div className="absolute inset-0 bg-red-500/20 rounded-lg backdrop-blur-[0.5px] flex items-center justify-center">
                        <span className="bg-red-600 text-white font-bold text-xs px-2 py-1 rounded shadow">
                          Remove
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="mt-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Page {i + 1}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Action CTA */}
          <div className="sticky bottom-6 p-4 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between">
            <div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Pages to remove:</div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                {selectedPages.length} marked for deletion ({totalPages - selectedPages.length} will remain)
              </div>
            </div>

            <button
              onClick={handleRemove}
              disabled={selectedPages.length === 0 || selectedPages.length >= totalPages}
              className="px-8 py-3.5 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 disabled:opacity-50 disabled:pointer-events-none text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-600/25 transition"
            >
              <Trash2 className="w-4 h-4" />
              <span>Remove {selectedPages.length} Pages</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
