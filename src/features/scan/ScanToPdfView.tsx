import React, { useState, useRef } from 'react';
import { Camera, RefreshCw, Sparkles, Sliders, Trash2, Plus, ArrowLeft, ArrowRight } from 'lucide-react';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { convertImagesToPdf, ImageItem } from '../../lib/image/imageToPdfEngine';
import { createManagedObjectURL, revokeManagedObjectURL } from '../../lib/files/memory';

export const ScanToPdfView: React.FC = () => {
  const [scans, setScans] = useState<ImageItem[]>([]);
  const [cameraActive, setCameraActive] = useState(false);
  const [filterMode, setFilterMode] = useState<'color' | 'contrast' | 'grayscale' | 'bw'>('contrast');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const startCamera = async () => {
    try {
      setCameraActive(true);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.warn('Camera access denied or unavailable', err);
      alert('Camera access denied or not available. You can also upload photos directly.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Draw video frame
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Apply filter enhancements for document readability
    if (filterMode !== 'color') {
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;

      for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        let gray = 0.299 * r + 0.587 * g + 0.114 * b;

        if (filterMode === 'contrast') {
          // Increase document contrast
          gray = (gray - 128) * 1.4 + 128;
          gray = Math.max(0, Math.min(255, gray));
          d[i] = gray;
          d[i + 1] = gray;
          d[i + 2] = gray;
        } else if (filterMode === 'grayscale') {
          d[i] = gray;
          d[i + 1] = gray;
          d[i + 2] = gray;
        } else if (filterMode === 'bw') {
          // High threshold black & white binary
          const v = gray > 140 ? 255 : 0;
          d[i] = v;
          d[i + 1] = v;
          d[i + 2] = v;
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `Scan_${scans.length + 1}.jpg`, { type: 'image/jpeg' });
        setScans((prev) => [
          ...prev,
          {
            id: Math.random().toString(36).substring(2, 9),
            file,
            name: file.name,
            size: file.size,
            previewUrl: createManagedObjectURL(blob),
            rotation: 0,
          },
        ]);
      },
      'image/jpeg',
      0.9
    );
  };

  const handleUploadFiles = (files: FileList | null) => {
    if (!files) return;
    const newItems: ImageItem[] = Array.from(files).map((file, idx) => ({
      id: Math.random().toString(36).substring(2, 9),
      file,
      name: file.name,
      size: file.size,
      previewUrl: createManagedObjectURL(file),
      rotation: 0,
    }));
    setScans((prev) => [...prev, ...newItems]);
  };

  const removeScan = (id: string) => {
    const item = scans.find((s) => s.id === id);
    if (item) revokeManagedObjectURL(item.previewUrl);
    setScans((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSavePdf = async () => {
    if (scans.length === 0) return;
    stopCamera();
    setStatus('processing');
    try {
      const blob = await convertImagesToPdf(scans, {
        pageSize: 'a4',
        orientation: 'auto',
        margin: 'small',
        imageFit: 'fit',
        quality: 'balanced',
      });
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to create scanned PDF.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    stopCamera();
    scans.forEach((s) => revokeManagedObjectURL(s.previewUrl));
    setScans([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Compiling Scanned Pages into PDF..."
        indeterminate={true}
        message="Enhancing document scans and assembling A4 pages..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Scanned PDF Created!"
        filename="Taveve-Document-Scan.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[{ label: 'Scanned Pages', value: `${scans.length} pages` }]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      {/* Camera Capture View */}
      {cameraActive ? (
        <div className="p-4 sm:p-6 rounded-2xl bg-black text-white space-y-4 shadow-2xl border border-slate-800">
          <div className="relative aspect-[4/3] sm:aspect-[16/9] bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            {/* Guide overlay */}
            <div className="absolute inset-8 border-2 border-dashed border-white/40 pointer-events-none rounded-lg" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Filter selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Mode:</span>
              <select
                value={filterMode}
                onChange={(e) => setFilterMode(e.target.value as any)}
                className="bg-slate-800 text-white text-xs px-2.5 py-1.5 rounded-lg border border-slate-700 focus:outline-none"
              >
                <option value="contrast">High Contrast (Best for docs)</option>
                <option value="color">Color Photo</option>
                <option value="grayscale">Grayscale</option>
                <option value="bw">Black & White (B&W)</option>
              </select>
            </div>

            {/* Snap & Done buttons */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={capturePhoto}
                className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 active:scale-95 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/30 transition"
              >
                <Camera className="w-4 h-4" />
                <span>Snap Page (#{scans.length + 1})</span>
              </button>

              <button
                type="button"
                onClick={stopCamera}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
              >
                Close Camera
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Camera Start Banner */
        <div className="p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-500 mx-auto flex items-center justify-center">
            <Camera className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Scan Documents With Your Device Camera
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            Point your camera at receipts, forms, or papers. Or upload photos directly from your gallery.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={startCamera}
              className="px-6 py-3 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <Camera className="w-4 h-4" />
              <span>Open Scanner Camera</span>
            </button>

            <label className="cursor-pointer px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-sm flex items-center gap-2 transition">
              <Plus className="w-4 h-4" />
              <span>Upload Photos</span>
              <input
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={(e) => handleUploadFiles(e.target.files)}
              />
            </label>
          </div>
        </div>
      )}

      {/* Scanned Pages Gallery */}
      {scans.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm text-slate-900 dark:text-white">
              Scanned Pages ({scans.length})
            </h4>
            <button
              onClick={resetAll}
              className="text-xs text-red-500 hover:underline font-semibold"
            >
              Clear All Scans
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {scans.map((scan, idx) => (
              <div
                key={scan.id}
                className="relative rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 flex flex-col shadow-sm"
              >
                <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mb-1">
                  <span>Page {idx + 1}</span>
                  <button
                    onClick={() => removeScan(scan.id)}
                    className="text-slate-400 hover:text-red-500"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="aspect-[3/4] bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={scan.previewUrl}
                    alt="Scan"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <button
              onClick={handleSavePdf}
              className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>Generate PDF from {scans.length} Scans</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
