import React, { useEffect, useState } from 'react';
import { loadPDFDocument, renderPDFPageToCanvas } from '../../lib/pdf/pdfRenderer';
import { Loader2 } from 'lucide-react';

interface PDFThumbnailProps {
  file?: File | Blob | ArrayBuffer;
  pdfDoc?: any;
  pageNumber?: number;
  scale?: number;
  rotation?: number;
  className?: string;
}

export const PDFThumbnail: React.FC<PDFThumbnailProps> = ({
  file,
  pdfDoc: providedDoc,
  pageNumber = 1,
  scale = 0.35,
  rotation = 0,
  className = '',
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);

    async function generateThumbnail() {
      try {
        let doc = providedDoc;
        if (!doc && file) {
          doc = await loadPDFDocument(file);
        }
        if (!doc) return;

        const canvas = await renderPDFPageToCanvas(doc, pageNumber, scale, rotation);
        if (active) {
          setDataUrl(canvas.toDataURL('image/jpeg', 0.8));
          setLoading(false);
        }
      } catch (err) {
        if (active) {
          console.warn('PDF Thumbnail render error:', err);
          setError(true);
          setLoading(false);
        }
      }
    }

    generateThumbnail();

    return () => {
      active = false;
    };
  }, [file, providedDoc, pageNumber, scale, rotation]);

  return (
    <div
      className={`relative flex items-center justify-center bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700/80 aspect-[1/1.414] ${className}`}
    >
      {loading && (
        <div className="flex flex-col items-center justify-center gap-1 text-slate-400">
          <Loader2 className="w-5 h-5 animate-spin text-orange-500" />
          <span className="text-[10px] font-mono">Page {pageNumber}</span>
        </div>
      )}

      {error && !loading && (
        <div className="text-[10px] text-slate-400 text-center p-2">
          Page {pageNumber}
        </div>
      )}

      {!loading && !error && dataUrl && (
        <img
          src={dataUrl}
          alt={`Page ${pageNumber}`}
          className="w-full h-full object-contain pointer-events-none"
        />
      )}
    </div>
  );
};
