import React, { useState, useEffect } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import {
  convertImagesToPdf,
  ImageItem,
  ImageToPdfSettings,
  PageSize,
  PageOrientation,
  PageMargin,
  ImageFit,
} from '../../lib/image/imageToPdfEngine';
import {
  createManagedObjectURL,
  revokeManagedObjectURL,
  formatBytes,
} from '../../lib/files/memory';
import { Button, Card } from '../../components/common/UIComponents';
import {
  RotateCw,
  Trash2,
  Plus,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Sliders,
} from 'lucide-react';

export const ImageToPdfView: React.FC = () => {
  const [images, setImages] = useState<ImageItem[]>([]);
  const [settings, setSettings] = useState<ImageToPdfSettings>({
    pageSize: 'a4',
    orientation: 'auto',
    margin: 'small',
    imageFit: 'fit',
    quality: 'balanced',
  });
  const [customFilename, setCustomFilename] = useState('Taveve-Document-Converted');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFiles = (files: File[]) => {
    const newItems: ImageItem[] = files.map((file) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      previewUrl: createManagedObjectURL(file),
      rotation: 0,
    }));
    setImages((prev) => [...prev, ...newItems]);
  };

  const removeImage = (id: string) => {
    const item = images.find((i) => i.id === id);
    if (item) revokeManagedObjectURL(item.previewUrl);
    setImages((prev) => prev.filter((i) => i.id !== id));
  };

  const rotateImage = (id: string) => {
    setImages((prev) =>
      prev.map((i) => (i.id === id ? { ...i, rotation: ((i.rotation || 0) + 90) % 360 } : i))
    );
  };

  const moveImage = (index: number, direction: 'left' | 'right') => {
    const target = direction === 'left' ? index - 1 : index + 1;
    if (target < 0 || target >= images.length) return;
    const newItems = [...images];
    const temp = newItems[index];
    newItems[index] = newItems[target];
    newItems[target] = temp;
    setImages(newItems);
  };

  const handleConvert = async () => {
    if (images.length === 0) return;
    setStatus('processing');
    try {
      const blob = await convertImagesToPdf(
        images,
        settings,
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
      setErrorMessage(err?.message || 'Failed to convert images to PDF.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    images.forEach((img) => revokeManagedObjectURL(img.previewUrl));
    setImages([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  useEffect(() => {
    return () => {
      images.forEach((img) => revokeManagedObjectURL(img.previewUrl));
    };
  }, []);

  const totalSize = images.reduce((acc, curr) => acc + curr.size, 0);

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Creating High-Quality PDF..."
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message="Scaling, rasterizing, and embedding images into PDF format..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDF Created Successfully!"
        filename={`${customFilename.trim() || 'Taveve-Document-Converted'}.pdf`}
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Images Converted', value: `${images.length} photos` },
          { label: 'Page Format', value: settings.pageSize.toUpperCase() },
          { label: 'Orientation', value: settings.orientation },
          { label: 'Margins', value: settings.margin },
        ]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8">
      {images.length === 0 ? (
        <FileDropzone
          onFilesSelected={handleFiles}
          accept={{
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/png': ['.png'],
            'image/webp': ['.webp'],
          }}
          title="Drop JPG, PNG, or WebP images here"
          subtitle="Convert photos, scanned documents, receipts, and images into a single PDF."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Grid: Image Preview Cards */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                <span className="font-bold">{images.length} Images</span>
                <span>•</span>
                <span>{formatBytes(totalSize)}</span>
              </div>

              <div className="flex items-center gap-2">
                <label className="cursor-pointer">
                  <Button variant="secondary" size="sm" leftIcon={<Plus className="w-4 h-4" />}>
                    Add Images
                  </Button>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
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

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {images.map((item, index) => (
                <Card key={item.id} className="p-3 flex flex-col group">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1.5">
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      Page #{index + 1}
                    </span>
                    <span>{formatBytes(item.size)}</span>
                  </div>

                  <div className="relative aspect-[1/1.2] bg-slate-100 dark:bg-dark-elevated rounded-xl overflow-hidden flex items-center justify-center p-1.5 border border-slate-200/60 dark:border-dark-border">
                    <img
                      src={item.previewUrl}
                      alt={item.name}
                      style={{
                        transform: `rotate(${item.rotation || 0}deg)`,
                      }}
                      className="max-h-full max-w-full object-contain transition-transform duration-200"
                    />
                  </div>

                  <div className="mt-2 text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {item.name}
                  </div>

                  {/* Actions */}
                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-slate-400">
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => moveImage(index, 'left')}
                        disabled={index === 0}
                        title="Move Left"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-dark-elevated disabled:opacity-30"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => moveImage(index, 'right')}
                        disabled={index === images.length - 1}
                        title="Move Right"
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-dark-elevated disabled:opacity-30"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => rotateImage(item.id)}
                        title="Rotate 90°"
                        className="p-1 rounded hover:bg-brand-50 dark:hover:bg-brand-950/40 hover:text-brand-500"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => removeImage(item.id)}
                        title="Delete Image"
                        className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Right Column: Settings Panel */}
          <Card className="p-6 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 dark:border-dark-border pb-3">
              <Sliders className="w-4 h-4 text-brand-500" />
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Document Settings
              </h3>
            </div>

            {/* Page Size Segmented Options */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Page Size
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'a4', label: 'A4' },
                  { id: 'fit', label: 'Fit Image' },
                  { id: 'letter', label: 'Letter' },
                  { id: 'a3', label: 'A3' },
                  { id: 'a5', label: 'A5' },
                  { id: 'legal', label: 'Legal' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, pageSize: opt.id as PageSize })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      settings.pageSize === opt.id
                        ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                        : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Orientation */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Orientation
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'auto', label: 'Auto' },
                  { id: 'portrait', label: 'Portrait' },
                  { id: 'landscape', label: 'Landscape' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, orientation: opt.id as PageOrientation })}
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all ${
                      settings.orientation === opt.id
                        ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                        : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Margins */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Margins
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'none', label: 'None' },
                  { id: 'small', label: '5mm' },
                  { id: 'medium', label: '10mm' },
                  { id: 'large', label: '15mm' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSettings({ ...settings, margin: opt.id as PageMargin })}
                    className={`py-2 px-1 text-center rounded-xl border text-[11px] font-bold transition-all ${
                      settings.margin === opt.id
                        ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                        : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Fit Mode */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Image Fit Mode
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, imageFit: 'fit' })}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    settings.imageFit === 'fit'
                      ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                      : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                  }`}
                >
                  Fit (No Crop)
                </button>
                <button
                  type="button"
                  onClick={() => setSettings({ ...settings, imageFit: 'fill' })}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                    settings.imageFit === 'fill'
                      ? 'border-brand-500 bg-brand-500/10 text-brand-600 dark:text-brand-400 ring-1 ring-brand-500'
                      : 'border-slate-200/80 dark:border-dark-border text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-dark-elevated'
                  }`}
                >
                  Fill Page
                </button>
              </div>
            </div>

            {/* Output File Name */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                File Name
              </label>
              <div className="flex items-center rounded-xl bg-slate-50 dark:bg-dark-elevated border border-slate-200/80 dark:border-dark-border overflow-hidden">
                <input
                  type="text"
                  value={customFilename}
                  onChange={(e) => setCustomFilename(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-transparent focus:outline-none dark:text-white font-medium"
                />
                <span className="px-3 text-xs font-mono text-slate-400 bg-slate-100 dark:bg-dark-surface border-l border-slate-200 dark:border-dark-border">
                  .pdf
                </span>
              </div>
            </div>

            {/* CTA Convert Button */}
            <div className="pt-2">
              <Button
                onClick={handleConvert}
                disabled={images.length === 0}
                size="lg"
                variant="primary"
                className="w-full"
                leftIcon={<Sparkles className="w-4 h-4" />}
              >
                Convert to PDF
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
