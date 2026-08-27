import React, { useState, useRef, useEffect, useCallback } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { loadPDFDocument, renderPDFPageToCanvas } from '../../lib/pdf/pdfRenderer';
import { signPdfDocument } from '../../lib/pdf/pdfEditEngine';
import { formatBytes } from '../../lib/files/memory';
import {
  PenTool,
  Type,
  Upload,
  Eraser,
  ChevronLeft,
  ChevronRight,
  Move,
  Maximize2,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  Sliders,
} from 'lucide-react';

export const SignPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [targetPage, setTargetPage] = useState<number>(1);

  // Canvas render of current PDF page
  const pageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [pageRendering, setPageRendering] = useState(false);
  const [pageSize, setPageSize] = useState({ width: 600, height: 800 });

  // Signature Creation States
  const [sigType, setSigType] = useState<'draw' | 'type' | 'upload'>('draw');
  const [penColor, setPenColor] = useState<string>('#0f172a');
  const [typedName, setTypedName] = useState('John Doe');
  const [fontStyle, setFontStyle] = useState<'cursive' | 'serif' | 'script' | 'handwriting'>('cursive');
  const [uploadedSigUrl, setUploadedSigUrl] = useState<string | null>(null);
  const [uploadedSigFile, setUploadedSigFile] = useState<File | null>(null);

  // Drawing Pad Canvas
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Interactive Drag & Resize Overlay on Document
  // Coordinates are stored in PERCENTAGE (0 - 100%) for resolution-independent placement
  const [xPct, setXPct] = useState<number>(55);
  const [yPct, setYPct] = useState<number>(75);
  const [widthPct, setWidthPct] = useState<number>(30);
  const [heightPct, setHeightPct] = useState<number>(12);

  // Dragging / Resizing interaction states
  const docContainerRef = useRef<HTMLDivElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartRef = useRef({ mouseX: 0, mouseY: 0, initialXPct: 0, initialYPct: 0 });
  const resizeStartRef = useRef({ mouseX: 0, mouseY: 0, initialWidthPct: 0, initialHeightPct: 0 });

  // Signature image preview for overlay
  const [signaturePreviewUrl, setSignaturePreviewUrl] = useState<string | null>(null);

  // Process Status
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // 1. Load Document
  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const doc = await loadPDFDocument(selected);
      setFile(selected);
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
      setTargetPage(1);
    } catch (err: any) {
      setErrorMessage('Could not load PDF document.');
      setStatus('error');
    }
  };

  // 2. Render target page to canvas
  const renderCurrentPage = useCallback(async () => {
    if (!pdfDoc) return;
    setPageRendering(true);
    try {
      const canvas = await renderPDFPageToCanvas(pdfDoc, targetPage, 1.2);
      const targetCanvas = pageCanvasRef.current;
      if (targetCanvas) {
        targetCanvas.width = canvas.width;
        targetCanvas.height = canvas.height;
        const ctx = targetCanvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(canvas, 0, 0);
        }
        setPageSize({ width: canvas.width, height: canvas.height });
      }
    } catch (err) {
      console.error('Error rendering page:', err);
    } finally {
      setPageRendering(false);
    }
  }, [pdfDoc, targetPage]);

  useEffect(() => {
    if (pdfDoc) {
      renderCurrentPage();
    }
  }, [pdfDoc, targetPage, renderCurrentPage]);

  // 3. Update Signature Preview Image on Overlay
  const updateSignaturePreview = useCallback(() => {
    if (sigType === 'draw') {
      const canvas = drawCanvasRef.current;
      if (canvas && hasDrawn) {
        setSignaturePreviewUrl(canvas.toDataURL('image/png'));
      } else {
        setSignaturePreviewUrl(null);
      }
    } else if (sigType === 'type') {
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = 400;
      tempCanvas.height = 160;
      const ctx = tempCanvas.getContext('2d');
      if (ctx) {
        let fontStr = 'italic 48px "Brush Script MT", cursive, sans-serif';
        if (fontStyle === 'serif') fontStr = 'italic 44px "Playfair Display", Georgia, serif';
        if (fontStyle === 'script') fontStr = 'italic 46px "Lucida Handwriting", cursive, sans-serif';
        if (fontStyle === 'handwriting') fontStr = '42px "Segoe Script", cursive, sans-serif';

        ctx.font = fontStr;
        ctx.fillStyle = penColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedName || 'Signature', 200, 80);
        setSignaturePreviewUrl(tempCanvas.toDataURL('image/png'));
      }
    } else if (sigType === 'upload') {
      setSignaturePreviewUrl(uploadedSigUrl);
    }
  }, [sigType, hasDrawn, typedName, fontStyle, penColor, uploadedSigUrl]);

  useEffect(() => {
    updateSignaturePreview();
  }, [updateSignaturePreview]);

  // 4. Drawing Pad Logic
  const clearCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSignaturePreviewUrl(null);
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    setIsDrawing(true);
    setHasDrawn(true);
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.beginPath();
    ctx.moveTo(clientX - rect.left, clientY - rect.top);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = drawCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = penColor;
    ctx.lineTo(clientX - rect.left, clientY - rect.top);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      updateSignaturePreview();
    }
  };

  // 5. Uploading Custom Signature File
  const handleUploadSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const f = e.target.files[0];
      setUploadedSigFile(f);
      const url = URL.createObjectURL(f);
      setUploadedSigUrl(url);
    }
  };

  // 6. Direct Dragging & Resizing Handlers on Document Overlay
  const handleMouseDownDrag = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    dragStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialXPct: xPct,
      initialYPct: yPct,
    };
  };

  const handleMouseDownResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    resizeStartRef.current = {
      mouseX: e.clientX,
      mouseY: e.clientY,
      initialWidthPct: widthPct,
      initialHeightPct: heightPct,
    };
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const container = docContainerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();

      if (isDragging) {
        const deltaX = e.clientX - dragStartRef.current.mouseX;
        const deltaY = e.clientY - dragStartRef.current.mouseY;

        const deltaXPct = (deltaX / rect.width) * 100;
        const deltaYPct = (deltaY / rect.height) * 100;

        let newX = dragStartRef.current.initialXPct + deltaXPct;
        let newY = dragStartRef.current.initialYPct + deltaYPct;

        // Boundaries clamp
        newX = Math.max(0, Math.min(100 - widthPct, newX));
        newY = Math.max(0, Math.min(100 - heightPct, newY));

        setXPct(Math.round(newX * 10) / 10);
        setYPct(Math.round(newY * 10) / 10);
      }

      if (isResizing) {
        const deltaX = e.clientX - resizeStartRef.current.mouseX;
        const deltaY = e.clientY - resizeStartRef.current.mouseY;

        const deltaWidthPct = (deltaX / rect.width) * 100;
        const deltaHeightPct = (deltaY / rect.height) * 100;

        let newW = resizeStartRef.current.initialWidthPct + deltaWidthPct;
        let newH = resizeStartRef.current.initialHeightPct + deltaHeightPct;

        newW = Math.max(10, Math.min(100 - xPct, newW));
        newH = Math.max(5, Math.min(100 - yPct, newH));

        setWidthPct(Math.round(newW * 10) / 10);
        setHeightPct(Math.round(newH * 10) / 10);
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, widthPct, heightPct, xPct, yPct]);

  // 7. Presets for Quick Placement
  const setPresetPosition = (pos: 'bottom-right' | 'bottom-left' | 'bottom-center' | 'center') => {
    switch (pos) {
      case 'bottom-right':
        setXPct(65);
        setYPct(80);
        setWidthPct(28);
        break;
      case 'bottom-left':
        setXPct(8);
        setYPct(80);
        setWidthPct(28);
        break;
      case 'bottom-center':
        setXPct(36);
        setYPct(80);
        setWidthPct(28);
        break;
      case 'center':
        setXPct(36);
        setYPct(44);
        setWidthPct(28);
        break;
    }
  };

  // 8. Convert current signature representation to PNG Blob
  const getSignaturePngBlob = (): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      if (sigType === 'draw') {
        const canvas = drawCanvasRef.current;
        if (!canvas) return reject(new Error('Canvas missing'));
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Canvas toBlob failed'))), 'image/png');
      } else if (sigType === 'type') {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = 500;
        tempCanvas.height = 200;
        const ctx = tempCanvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas context error'));

        let fontStr = 'italic 54px "Brush Script MT", cursive, sans-serif';
        if (fontStyle === 'serif') fontStr = 'italic 48px "Playfair Display", Georgia, serif';
        if (fontStyle === 'script') fontStr = 'italic 50px "Lucida Handwriting", cursive, sans-serif';
        if (fontStyle === 'handwriting') fontStr = '46px "Segoe Script", cursive, sans-serif';

        ctx.font = fontStr;
        ctx.fillStyle = penColor;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedName || 'Signature', 250, 100);

        tempCanvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Type toBlob failed'))), 'image/png');
      } else if (sigType === 'upload') {
        if (!uploadedSigFile) return reject(new Error('No signature image uploaded.'));
        resolve(uploadedSigFile);
      } else {
        reject(new Error('Please draw, type, or upload a signature first.'));
      }
    });
  };

  // 9. Apply Signature to PDF
  const handleSign = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const sigPng = await getSignaturePngBlob();
      const blob = await signPdfDocument(file, sigPng, {
        pageIndex: targetPage - 1,
        xPct: xPct,
        yPct: yPct,
        widthPct: widthPct,
      });
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to sign PDF document.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setPdfDoc(null);
    setTotalPages(0);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
    if (uploadedSigUrl) URL.revokeObjectURL(uploadedSigUrl);
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Stamping Electronic Signature..."
        indeterminate={true}
        message="Embedding vector signature directly onto selected page coordinates..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="PDF Signed Successfully!"
        filename="Taveve-Signed.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Document Name', value: file?.name || 'document.pdf' },
          { label: 'Target Page', value: `Page ${targetPage} of ${totalPages}` },
          { label: 'Signature Mode', value: sigType.toUpperCase() },
          { label: 'Position (X, Y)', value: `${Math.round(xPct)}%, ${Math.round(yPct)}%` },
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
          title="Select a PDF to sign"
          subtitle="Interactive direct placement: Drag and resize your signature right on top of the document page."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Visual Document Canvas with Interactive Signature Box (7 Cols) */}
          <div className="lg:col-span-7 space-y-4">
            {/* Top Toolbar: Navigation & Zoom Info */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={targetPage <= 1}
                  onClick={() => setTargetPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 px-2 font-mono">
                  Halaman {targetPage} dari {totalPages}
                </span>
                <button
                  type="button"
                  disabled={targetPage >= totalPages}
                  onClick={() => setTargetPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-30 disabled:pointer-events-none transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 px-2.5 py-1 rounded-full border border-orange-200 dark:border-orange-900/40 flex items-center gap-1">
                  <Move className="w-3 h-3" /> Geser & Tarik di Dokumen
                </span>
                <button
                  onClick={resetAll}
                  className="text-xs font-semibold text-slate-400 hover:text-red-500 transition px-2 py-1"
                >
                  Ganti File
                </button>
              </div>
            </div>

            {/* Document Interactive Board */}
            <div className="p-4 sm:p-6 rounded-2xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex justify-center items-center overflow-auto max-h-[750px] shadow-inner select-none">
              <div
                ref={docContainerRef}
                className="relative bg-white shadow-2xl rounded-sm overflow-hidden border border-slate-300 dark:border-slate-700 transition-all"
                style={{ width: '100%', maxWidth: '650px' }}
              >
                {/* PDF Page Canvas */}
                <canvas ref={pageCanvasRef} className="w-full h-auto block" />

                {/* Loading overlay for page switch */}
                {pageRendering && (
                  <div className="absolute inset-0 bg-white/70 dark:bg-slate-900/70 flex items-center justify-center text-xs font-bold text-orange-500 backdrop-blur-xs">
                    Memuat Halaman...
                  </div>
                )}

                {/* Direct Interactive Signature Overlay Stamp */}
                <div
                  onMouseDown={handleMouseDownDrag}
                  style={{
                    top: `${yPct}%`,
                    left: `${xPct}%`,
                    width: `${widthPct}%`,
                    height: `${heightPct}%`,
                  }}
                  className={`absolute cursor-move rounded-lg border-2 transition-colors ${
                    isDragging
                      ? 'border-orange-600 bg-orange-500/25 ring-2 ring-orange-500/50 shadow-lg'
                      : 'border-orange-500 border-dashed bg-orange-500/10 hover:bg-orange-500/20 hover:border-solid shadow-md'
                  } flex items-center justify-center p-1 group`}
                >
                  {/* Signature Visual Render or Placeholder */}
                  {signaturePreviewUrl ? (
                    <img
                      src={signaturePreviewUrl}
                      alt="Signature Preview"
                      className="w-full h-full object-contain pointer-events-none select-none drop-shadow-sm"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center p-1 pointer-events-none">
                      <PenTool className="w-3.5 h-3.5 text-orange-500 mb-0.5" />
                      <span className="text-[10px] font-bold text-orange-700 dark:text-orange-300 leading-tight">
                        Geser Posisi Tanda Tangan
                      </span>
                    </div>
                  )}

                  {/* Corner Badge */}
                  <div className="absolute -top-3 -left-2 bg-orange-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1 pointer-events-none">
                    <Move className="w-2.5 h-2.5" /> Tanda Tangan
                  </div>

                  {/* Corner Resize Handle */}
                  <div
                    onMouseDown={handleMouseDownResize}
                    className="absolute -bottom-2 -right-2 w-5 h-5 bg-orange-600 hover:bg-orange-700 border-2 border-white rounded-full cursor-nwse-resize shadow-md flex items-center justify-center text-white transition transform hover:scale-110"
                    title="Tarik untuk mengubah ukuran"
                  >
                    <Maximize2 className="w-2.5 h-2.5 rotate-90" />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Placement Presets */}
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-orange-500" /> Posisi Cepat:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'bottom-right', label: 'Bawah Kanan' },
                  { id: 'bottom-left', label: 'Bawah Kiri' },
                  { id: 'bottom-center', label: 'Bawah Tengah' },
                  { id: 'center', label: 'Tengah Dokumen' },
                ].map((pos) => (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => setPresetPosition(pos.id as any)}
                    className="px-2.5 py-1 text-[11px] font-semibold rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 dark:hover:bg-orange-950/30 hover:text-orange-600 dark:hover:text-orange-400 border border-slate-200 dark:border-slate-700 transition"
                  >
                    {pos.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Signature Creator Studio (5 Cols) */}
          <div className="lg:col-span-5 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-orange-500" />
                Desain Tanda Tangan
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Buat goresan asli, ketik nama dengan font indah, atau unggah foto cap
              </p>
            </div>

            {/* Mode Switcher Tabs */}
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'draw', label: 'Gambar', icon: PenTool },
                { id: 'type', label: 'Ketik Teks', icon: Type },
                { id: 'upload', label: 'Upload File', icon: Upload },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = sigType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSigType(tab.id as any)}
                    className={`py-2.5 px-2 rounded-xl border flex flex-col items-center justify-center gap-1 text-xs font-bold transition ${
                      active
                        ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                        : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Color Palette (Ink Color) */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Warna Tinta:</span>
              <div className="flex items-center gap-2">
                {[
                  { color: '#0f172a', label: 'Hitam' },
                  { color: '#1d4ed8', label: 'Biru Tua' },
                  { color: '#0284c7', label: 'Biru Cyan' },
                  { color: '#b91c1c', label: 'Merah' },
                ].map((c) => (
                  <button
                    key={c.color}
                    type="button"
                    onClick={() => setPenColor(c.color)}
                    style={{ backgroundColor: c.color }}
                    className={`w-6 h-6 rounded-full border-2 transition ${
                      penColor === c.color ? 'border-orange-500 ring-2 ring-orange-500/40 scale-110' : 'border-white dark:border-slate-800'
                    }`}
                    title={c.label}
                  />
                ))}
              </div>
            </div>

            {/* 1. Draw Pad Mode */}
            {sigType === 'draw' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-700 dark:text-slate-300">
                  <span>Goreskan tanda tangan di kanvas:</span>
                  <button
                    type="button"
                    onClick={clearCanvas}
                    className="inline-flex items-center gap-1 text-slate-400 hover:text-red-500 transition text-xs"
                  >
                    <Eraser className="w-3.5 h-3.5" />
                    <span>Hapus Kanvas</span>
                  </button>
                </div>
                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl overflow-hidden bg-white shadow-inner">
                  <canvas
                    ref={drawCanvasRef}
                    width={500}
                    height={160}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                    className="w-full h-[160px] cursor-crosshair touch-none"
                  />
                </div>
                <p className="text-[11px] text-slate-400 text-center">
                  Goresan langsung muncul secara real-time di atas halaman dokumen PDF sebelah kiri.
                </p>
              </div>
            )}

            {/* 2. Type Name Mode */}
            {sigType === 'type' && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Ketik Nama Lengkap:
                  </label>
                  <input
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="e.g. Budi Santoso"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Pilihan Gaya Font Kaligrafi:
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'cursive', font: '"Brush Script MT", cursive', name: 'Brush Calligraphy' },
                      { id: 'serif', font: '"Playfair Display", serif', name: 'Formal Elegant' },
                      { id: 'script', font: '"Lucida Handwriting", cursive', name: 'Handwritten Script' },
                      { id: 'handwriting', font: '"Segoe Script", cursive', name: 'Modern Signature' },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setFontStyle(f.id as any)}
                        style={{ fontFamily: f.font }}
                        className={`p-3 rounded-xl border text-sm text-center truncate transition ${
                          fontStyle === f.id
                            ? 'border-orange-500 bg-orange-500/10 text-orange-600 dark:text-orange-400 ring-1 ring-orange-500'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {typedName || f.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 3. Upload File Mode */}
            {sigType === 'upload' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Pilih File Gambar Tanda Tangan / Cap (PNG transparan disarankan):
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadSignature}
                  className="w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-orange-500 file:text-white hover:file:bg-orange-600 file:cursor-pointer"
                />
                {uploadedSigUrl && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                    <img src={uploadedSigUrl} alt="Uploaded Stamp" className="max-h-24 object-contain" />
                  </div>
                )}
              </div>
            )}

            {/* Placement Coordinates Fine Tuning */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex justify-between text-xs text-slate-500 font-mono">
                <span>Posisi: X={Math.round(xPct)}%, Y={Math.round(yPct)}%</span>
                <span>Lebar: {Math.round(widthPct)}%</span>
              </div>
            </div>

            {/* CTA Apply & Download */}
            <div className="pt-2">
              <button
                onClick={handleSign}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Terapkan Tanda Tangan & Simpan PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
