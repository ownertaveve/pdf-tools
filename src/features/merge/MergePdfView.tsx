import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { mergePDFs } from '../../lib/pdf/pdfOrganizeEngine';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { formatBytes } from '../../lib/files/memory';
import { Button, Card } from '../../components/common/UIComponents';
import {
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  Layers,
} from 'lucide-react';

interface MergeFileItem {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
}

export const MergePdfView: React.FC = () => {
  const [items, setItems] = useState<MergeFileItem[]>([]);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFiles = async (files: File[]) => {
    const newItems: MergeFileItem[] = [];

    for (const file of files) {
      try {
        const doc = await loadPDFDocument(file);
        newItems.push({
          id: Math.random().toString(36).substring(2, 9),
          file,
          name: file.name,
          size: file.size,
          pageCount: doc.numPages,
        });
      } catch (err) {
        console.error('Failed to load PDF doc', err);
      }
    }

    setItems((prev) => [...prev, ...newItems]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const newItems = [...items];
    const temp = newItems[index];
    newItems[index] = newItems[targetIndex];
    newItems[targetIndex] = temp;
    setItems(newItems);
  };

  const handleMerge = async () => {
    if (items.length < 2) return;
    setStatus('processing');
    try {
      const blob = await mergePDFs(
        items.map((i) => i.file),
        (current, total) => {
          setProgress({
            current,
            total,
            percentage: Math.round((current / total) * 100),
          });
        }
      );
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to merge PDF files. Please check if files are valid.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setItems([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  const totalPages = items.reduce((acc, curr) => acc + curr.pageCount, 0);
  const totalSize = items.reduce((acc, curr) => acc + curr.size, 0);

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Merging PDF Documents..."
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message="Combining pages and metadata safely in browser memory..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDFs Merged Successfully!"
        filename="Taveve-Merged.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Total Files', value: `${items.length} documents` },
          { label: 'Total Pages', value: `${totalPages} pages` },
        ]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8">
      {items.length === 0 ? (
        <FileDropzone
          onFilesSelected={handleFiles}
          accept={{ 'application/pdf': ['.pdf'] }}
          title="Drop multiple PDF files here"
          subtitle="Combine them in any sequence. Drag or move cards to reorder."
        />
      ) : (
        <div className="space-y-6">
          {/* Header Bar */}
          <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
              <span className="font-bold">{items.length} Files</span>
              <span>•</span>
              <span>{totalPages} Pages</span>
              <span>•</span>
              <span>{formatBytes(totalSize)}</span>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer">
                <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                  Add More
                </Button>
                <input
                  type="file"
                  multiple
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.length) {
                      handleFiles(Array.from(e.target.files));
                    }
                  }}
                />
              </label>

              <Button variant="ghost" size="sm" onClick={resetAll} className="text-red-500 hover:text-red-600">
                Clear All
              </Button>
            </div>
          </Card>

          {/* PDF Cards Grid */}
          <div className="grid grid-cols-1 gap-3">
            {items.map((item, index) => (
              <Card
                key={item.id}
                className="p-3.5 flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-3.5 overflow-hidden">
                  <div className="w-6 text-center text-xs font-mono font-bold text-slate-400">
                    #{index + 1}
                  </div>

                  <div className="w-12 h-16 shrink-0 shadow-subtle-sm rounded overflow-hidden">
                    <PDFThumbnail file={item.file} pageNumber={1} scale={0.2} />
                  </div>

                  <div className="overflow-hidden">
                    <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {item.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                      <span>{item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'}</span>
                      <span>•</span>
                      <span>{formatBytes(item.size)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => moveItem(index, 'up')}
                    disabled={index === 0}
                    title="Move Up"
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-elevated disabled:opacity-30 transition-colors"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => moveItem(index, 'down')}
                    disabled={index === items.length - 1}
                    title="Move Down"
                    className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-dark-elevated disabled:opacity-30 transition-colors"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => removeItem(item.id)}
                    title="Remove File"
                    className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors ml-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            ))}
          </div>

          {/* Sticky Mobile/Desktop Action CTA */}
          <div className="sticky bottom-6 z-30 p-4 sm:p-5 rounded-2xl bg-white/90 dark:bg-dark-surface/90 backdrop-blur-md border border-slate-200/80 dark:border-dark-border shadow-subtle-xl flex items-center justify-between gap-4">
            <div>
              <div className="text-xs text-slate-500 dark:text-dark-muted font-medium">Ready to combine</div>
              <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white">
                {items.length} PDFs ({totalPages} total pages)
              </div>
            </div>

            <Button
              onClick={handleMerge}
              disabled={items.length < 2}
              size="lg"
              variant="primary"
              leftIcon={<Layers className="w-4 h-4" />}
            >
              Merge {items.length} PDFs
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
