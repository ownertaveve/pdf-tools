import { PDFDocument } from 'pdf-lib';
import jsPDF from 'jspdf';
import { loadPDFDocument, renderPDFPageToCanvas } from './pdfRenderer';

export type CompressionPreset = 'low' | 'balanced' | 'high';

export interface CompressResult {
  blob: Blob;
  originalSize: number;
  newSize: number;
  savedBytes: number;
  reductionPercentage: number;
}

/**
 * Honest Client-Side PDF Compressor
 * Re-samples vector/raster pages into optimized JPEG streams at targeted DPI and quality
 */
export async function compressPDF(
  file: File,
  preset: CompressionPreset = 'balanced',
  onProgress?: (current: number, total: number) => void
): Promise<CompressResult> {
  const originalSize = file.size;
  const pdfDoc = await loadPDFDocument(file);
  const totalPages = pdfDoc.numPages;

  // Preset parameters
  const config = {
    low: { scale: 1.5, quality: 0.85 }, // High visual quality
    balanced: { scale: 1.2, quality: 0.72 }, // Default balanced
    high: { scale: 0.95, quality: 0.55 }, // High compression
  }[preset];

  let newPdf: jsPDF | null = null;

  for (let i = 1; i <= totalPages; i++) {
    if (onProgress) onProgress(i, totalPages);

    const canvas = await renderPDFPageToCanvas(pdfDoc, i, config.scale);
    const jpegData = canvas.toDataURL('image/jpeg', config.quality);

    // Calculate dimensions in mm
    const mmPerPx = 0.264583;
    const pageW = (canvas.width / config.scale) * mmPerPx;
    const pageH = (canvas.height / config.scale) * mmPerPx;
    const orientation = pageW >= pageH ? 'landscape' : 'portrait';

    if (i === 1) {
      newPdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [pageW, pageH],
      });
    } else if (newPdf) {
      newPdf.addPage([pageW, pageH], orientation);
    }

    if (newPdf) {
      newPdf.addImage(jpegData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST');
    }
  }

  if (!newPdf) throw new Error('Failed to create compressed document');

  const compressedBlob = newPdf.output('blob');
  const newSize = compressedBlob.size;

  // If compression resulted in larger file (e.g. pure text pdf), return original
  let finalBlob = compressedBlob;
  let finalSize = newSize;

  if (newSize >= originalSize) {
    finalBlob = file;
    finalSize = originalSize;
  }

  const savedBytes = Math.max(0, originalSize - finalSize);
  const reductionPercentage = Math.round((savedBytes / originalSize) * 100);

  return {
    blob: finalBlob,
    originalSize,
    newSize: finalSize,
    savedBytes,
    reductionPercentage,
  };
}
