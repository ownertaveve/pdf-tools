import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { addPageNumbersToPDF, PageNumberPosition, PageNumberFormat } from '../../lib/pdf/pdfEditEngine';
import { formatBytes } from '../../lib/files/memory';
import { ListOrdered, Sliders } from 'lucide-react';

export const AddPageNumbersView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);

  const [position, setPosition] = useState<PageNumberPosition>('bottom-right');
  const [format, setFormat] = useState<PageNumberFormat>('page-n-of-total');
  const [startNumber, setStartNumber] = useState<number>(1);
  const [fontSize, setFontSize] = useState<number>(10);
  const [margin, setMargin] = useState<number>(20);
  const [color, setColor] = useState<string>('#334155');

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

  const handleApplyNumbers = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const blob = await addPageNumbersToPDF(file, {
        position,
        format,
        startNumber,
        fontSize,
        margin,
        color,
      });
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to add page numbers.');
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
        stage="Adding Page Numbers..."
        indeterminate={true}
        message="Calculating coordinates and stamping typography onto pages..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Page Numbers Added Successfully!"
        filename="Taveve-Page-Numbers.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Numbered Pages', value: `${totalPages} pages` },
          { label: 'Position', value: position.replace('-', ' ') },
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
          title="Select a PDF to add page numbers"
          subtitle="Customize position, prefix format, starting index, and typography."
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
                Page Numbering Options
              </h3>
            </div>

            {/* Position Matrix (6 buttons) */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Number Position
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'top-left', label: 'Top Left' },
                  { id: 'top-center', label: 'Top Center' },
                  { id: 'top-right', label: 'Top Right' },
                  { id: 'bottom-left', label: 'Bottom Left' },
                  { id: 'bottom-center', label: 'Bottom Center' },
                  { id: 'bottom-right', label: 'Bottom Right' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPosition(item.id as PageNumberPosition)}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition ${
                      position === item.id
                        ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Format Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Numbering Template
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'number', label: '1' },
                  { id: 'page-n', label: 'Page 1' },
                  { id: 'n-of-total', label: '1 / 15' },
                  { id: 'page-n-of-total', label: 'Page 1 of 15' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormat(item.id as PageNumberFormat)}
                    className={`py-2 px-3 rounded-xl border text-xs font-mono font-bold transition ${
                      format === item.id
                        ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Start Number & Font Size */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Starting Number
                </label>
                <input
                  type="number"
                  min={1}
                  value={startNumber}
                  onChange={(e) => setStartNumber(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Font Size ({fontSize}pt)
                </label>
                <input
                  type="number"
                  min={6}
                  max={24}
                  value={fontSize}
                  onChange={(e) => setFontSize(parseInt(e.target.value, 10) || 10)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                />
              </div>
            </div>

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleApplyNumbers}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <ListOrdered className="w-4 h-4" />
                <span>Insert Page Numbers</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
