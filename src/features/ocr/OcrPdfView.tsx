import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFThumbnail } from '../../components/pdf/PDFThumbnail';
import { loadPDFDocument } from '../../lib/pdf/pdfRenderer';
import { runOcrOnPdf, OcrLanguage, extractSelectableText } from '../../lib/pdf/pdfOcrEngine';
import { triggerDownload } from '../../lib/files/memory';
import { Eye, Download, Copy, Check, FileText } from 'lucide-react';

export const OcrPdfView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [language, setLanguage] = useState<OcrLanguage>('eng');
  const [mode, setMode] = useState<'ocr' | 'direct'>('ocr');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progressMessage, setProgressMessage] = useState<string>('Initializing OCR...');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [extractedText, setExtractedText] = useState<string>('');
  const [copied, setCopied] = useState(false);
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

  const handleRunOcr = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      if (mode === 'direct') {
        const text = await extractSelectableText(file, (current, total) => {
          setProgress({ current, total, percentage: Math.round((current / total) * 100) });
          setProgressMessage(`Reading page ${current} of ${total}...`);
        });
        setExtractedText(text);
        setStatus('success');
      } else {
        const res = await runOcrOnPdf(file, language, (current, total, msg) => {
          setProgress({ current, total, percentage: total > 0 ? Math.round((current / total) * 100) : 0 });
          setProgressMessage(msg);
        });
        setExtractedText(res.text);
        setStatus('success');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'OCR processing failed.');
      setStatus('error');
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(extractedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([extractedText], { type: 'text/plain;charset=utf-8' });
    const base = file?.name.replace(/\.[^/.]+$/, '') || 'document';
    triggerDownload(blob, `Taveve-${base}-OCR.txt`);
  };

  const resetAll = () => {
    setFile(null);
    setTotalPages(0);
    setStatus('idle');
    setExtractedText('');
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Running Optical Character Recognition..."
        progress={progress.percentage}
        current={progress.current}
        total={progress.total}
        message={progressMessage}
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
          accept={{ 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.png', '.jpeg'] }}
          title="Select a PDF or scanned image for OCR"
          subtitle="Extract words, sentences, and paragraphs using in-browser WebAssembly OCR."
        />
      ) : status === 'success' ? (
        /* Results View */
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
                OCR Text Extracted ({totalPages} pages)
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {extractedText.length} characters recognized
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Text'}</span>
              </button>

              <button
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white text-xs font-bold shadow transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .TXT</span>
              </button>

              <button
                onClick={resetAll}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition ml-2"
              >
                Start Over
              </button>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-inner">
            <textarea
              readOnly
              value={extractedText}
              rows={16}
              className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-xs sm:text-sm font-mono leading-relaxed focus:outline-none dark:text-slate-200 border border-slate-200 dark:border-slate-800 resize-y"
            />
          </div>
        </div>
      ) : (
        /* Configuration View */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Left Preview */}
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{totalPages} pages</p>
            </div>

            <div className="max-w-[200px] mx-auto py-2">
              <PDFThumbnail file={file} pageNumber={1} scale={0.35} />
              <div className="text-[11px] text-center text-slate-400 mt-1">Page 1 of {totalPages}</div>
            </div>

            <button
              onClick={resetAll}
              className="w-full py-2 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition"
            >
              Choose Another File
            </button>
          </div>

          {/* Right OCR Settings */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              OCR Engine Settings
            </h3>

            {/* Mode selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Extraction Method
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setMode('ocr')}
                  className={`p-3 rounded-xl border text-left transition ${
                    mode === 'ocr'
                      ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Tesseract WASM OCR</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Scanned docs & images</div>
                </button>

                <button
                  type="button"
                  onClick={() => setMode('direct')}
                  className={`p-3 rounded-xl border text-left transition ${
                    mode === 'direct'
                      ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="font-bold text-xs text-slate-900 dark:text-white">Direct Stream Reader</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Fast selectable text extract</div>
                </button>
              </div>
            </div>

            {/* Language */}
            {mode === 'ocr' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Document Language Model
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'eng', label: 'English', desc: 'Standard latin' },
                    { id: 'ind', label: 'Indonesian', desc: 'Bahasa Indonesia' },
                    { id: 'eng+ind', label: 'English + Indo', desc: 'Bilingual' },
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => setLanguage(lang.id as OcrLanguage)}
                      className={`p-3 rounded-xl border text-left transition ${
                        language === lang.id
                          ? 'border-orange-500 bg-orange-500/10 ring-1 ring-orange-500'
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <div className="font-bold text-xs text-slate-900 dark:text-white">{lang.label}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{lang.desc}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handleRunOcr}
                className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
              >
                <Eye className="w-4 h-4" />
                <span>Recognize & Extract Text</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
