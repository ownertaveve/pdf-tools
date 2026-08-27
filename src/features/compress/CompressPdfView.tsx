import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { compressPDF, CompressionPreset, CompressResult } from '../../lib/pdf/pdfCompressEngine';
import { formatBytes } from '../../lib/files/memory';
import { Button, Card } from '../../components/common/UIComponents';
import { FileArchive, Zap } from 'lucide-react';

export const CompressPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [preset, setPreset] = useState<CompressionPreset>('balanced');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [result, setResult] = useState<CompressResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const doc = await loadPDFDocument(selected);
      setFile(selected);
      setTotalPages(doc.numPages);
    } catch (err: any) {
      setErrorMessage('Gagal memuat dokumen PDF.');
      setStatus('error');
    }
  };

  const handleCompress = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const res = await compressPDF(file, preset, (current, total) => {
        setProgress({
          current,
          total,
          percentage: Math.round((current / total) * 100),
        });
      });
      setResult(res);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Gagal mengompres PDF.');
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
        stage="Mengompres Dokumen PDF..."
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message="Mengoptimalkan aset gambar raster dan struktur dokumen secara lokal..."
      />
    );
  }

  if (status === 'success' && result) {
    return (
      <ResultCard
        title="PDF Berhasil Dikompres!"
        filename="Taveve-Compressed.pdf"
        blob={result.blob}
        onReset={resetAll}
        details={[
          { label: 'Ukuran Asli', value: formatBytes(result.originalSize) },
          { label: 'Ukuran Hasil Kompres', value: formatBytes(result.newSize) },
          { label: 'Ruang Dihemat', value: `${result.reductionPercentage}% lebih kecil` },
          { label: 'Level Kompresi', value: preset.toUpperCase() },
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
          title="Pilih PDF yang ingin dikompres"
          subtitle="Kecilkan ukuran file dengan menjaga keterbacaan dokumen secara langsung di browser Anda."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Preview */}
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {totalPages} halaman • {formatBytes(file.size)}
              </p>
            </div>

            <div className="max-w-[200px] mx-auto py-2">
              <PDFThumbnail file={file} pageNumber={1} scale={0.35} />
              <div className="text-[11px] text-center text-slate-400 mt-1">Halaman 1 dari {totalPages}</div>
            </div>

            <Button variant="outline" size="sm" onClick={resetAll} className="w-full">
              Ganti Dokumen PDF
            </Button>
          </Card>

          {/* Right Presets */}
          <Card className="lg:col-span-2 p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-dark-border pb-3">
              <Zap className="w-4 h-4 text-brand-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Tingkat Kompresi
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  id: 'low',
                  title: 'Kompresi Ringan',
                  desc: 'Kualitas visual sangat tinggi, pengurangan ukuran standar.',
                  badge: 'Kualitas Terbaik',
                },
                {
                  id: 'balanced',
                  title: 'Kompresi Seimbang',
                  desc: 'Direkomendasikan untuk dokumen resmi, e-book, dan email.',
                  badge: 'Direkomendasikan',
                },
                {
                  id: 'high',
                  title: 'Kompresi Tinggi',
                  desc: 'Ukuran file terkecil dengan optimasi gambar lebih agresif.',
                  badge: 'Hemat Ruang Maksimal',
                },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id as CompressionPreset)}
                  className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between ${
                    preset === item.id
                      ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                      : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                  }`}
                >
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-brand-100 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 mb-2">
                      {item.badge}
                    </span>
                    <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-dark-muted mt-1 leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-dark-elevated border border-slate-200/60 dark:border-dark-border text-xs text-slate-500 dark:text-dark-muted leading-relaxed">
              💡 <strong>Kompresi Lokal Jujur:</strong> Pengurangan ukuran file dilakukan langsung di memori perangkat dengan mengoptimalkan lapisan gambar raster. Dokumen yang murni berisi teks atau vektor mungkin mengalami perubahan ukuran yang kecil.
            </div>

            {/* CTA */}
            <div className="pt-2">
              <Button
                onClick={handleCompress}
                size="lg"
                variant="primary"
                className="w-full"
                leftIcon={<FileArchive className="w-4 h-4" />}
              >
                Kompres PDF Sekarang
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
