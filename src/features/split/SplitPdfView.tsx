import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { splitPDF, SplitMode } from '../../lib/pdf/pdfSplitEngine';
import { formatBytes } from '../../lib/files/memory';
import { Button, Card } from '../../components/common/UIComponents';
import { Scissors, FileText } from 'lucide-react';

export const SplitPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [mode, setMode] = useState<SplitMode>('range');
  const [ranges, setRanges] = useState<string>('1-2');
  const [everyN, setEveryN] = useState<number>(2);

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
      setRanges(`1-${Math.min(doc.numPages, 2)}`);
    } catch (err: any) {
      setErrorMessage('Gagal memuat dokumen PDF. File mungkin terenkripsi atau rusak.');
      setStatus('error');
    }
  };

  const handleSplit = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const res = await splitPDF(
        file,
        { mode, ranges, everyN },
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
      setErrorMessage(err?.message || 'Gagal memisahkan PDF.');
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
        stage="Memisahkan Dokumen PDF..."
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message="Mengekstrak stream halaman dan mengemas file..."
      />
    );
  }

  if (status === 'success' && result) {
    return (
      <ResultCard
        title="PDF Berhasil Dipisahkan!"
        filename={result.filename}
        blob={result.blob}
        primaryActionLabel={result.isZip ? 'Unduh Arsip ZIP' : 'Unduh Hasil PDF'}
        onReset={resetAll}
        details={[
          { label: 'File Sumber', value: file?.name || '' },
          { label: 'Halaman Asli', value: `${totalPages} halaman` },
          { label: 'Tipe Output', value: result.isZip ? 'ZIP Banyak File' : 'PDF Tunggal' },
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
          title="Pilih PDF yang ingin dipisahkan"
          subtitle="Ekstrak halaman individual, rentang kustom, atau bagi per N halaman."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Preview */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="overflow-hidden">
                <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                  {file.name}
                </h3>
                <p className="text-xs text-slate-400">
                  {totalPages} halaman • {formatBytes(file.size)}
                </p>
              </div>
            </div>

            <div className="max-w-[200px] mx-auto py-2">
              <PDFThumbnail file={file} pageNumber={1} scale={0.35} />
              <div className="text-[11px] text-center text-slate-400 mt-1">Halaman 1 dari {totalPages}</div>
            </div>

            <Button variant="outline" size="sm" onClick={resetAll} className="w-full">
              Ganti File Dokumen
            </Button>
          </Card>

          {/* Right Configuration */}
          <Card className="lg:col-span-2 p-6 space-y-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Konfigurasi Pemisahan
            </h3>

            {/* Split Mode Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  mode === 'range'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500 font-bold'
                    : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold">Rentang Kustom</div>
                <div className="text-[11px] text-slate-400 mt-1 font-normal">misal: 1-3, 5, 7-10</div>
              </button>

              <button
                type="button"
                onClick={() => setMode('extract-all')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  mode === 'extract-all'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500 font-bold'
                    : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold">Semua Halaman</div>
                <div className="text-[11px] text-slate-400 mt-1 font-normal">Ekspor tiap halaman terpisah</div>
              </button>

              <button
                type="button"
                onClick={() => setMode('every-n')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  mode === 'every-n'
                    ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500 font-bold'
                    : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                }`}
              >
                <div className="text-xs sm:text-sm font-bold">Setiap N Halaman</div>
                <div className="text-[11px] text-slate-400 mt-1 font-normal">Bagi per bagian sama</div>
              </button>
            </div>

            {/* Sub Inputs */}
            {mode === 'range' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Rentang Halaman (1 sampai {totalPages})
                </label>
                <input
                  type="text"
                  value={ranges}
                  onChange={(e) => setRanges(e.target.value)}
                  placeholder="misal: 1-2, 4, 5-8"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-slate-800 dark:text-slate-100"
                />
                <p className="text-[11px] text-slate-400">
                  Pisahkan nomor halaman dengan koma. Contoh: 1-3, 5, 8-10.
                </p>
              </div>
            )}

            {mode === 'every-n' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Pisahkan Setiap:
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={totalPages}
                    value={everyN}
                    onChange={(e) => setEveryN(parseInt(e.target.value, 10) || 1)}
                    className="w-24 px-4 py-2 rounded-xl bg-slate-50 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 font-mono text-slate-800 dark:text-slate-100 text-center font-bold"
                  />
                  <span className="text-sm text-slate-600 dark:text-slate-400 font-medium">halaman per file</span>
                </div>
              </div>
            )}

            {/* Split Action Button */}
            <div className="pt-2">
              <Button
                onClick={handleSplit}
                size="lg"
                variant="primary"
                className="w-full"
                leftIcon={<Scissors className="w-4 h-4" />}
              >
                Pisahkan PDF Sekarang
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
