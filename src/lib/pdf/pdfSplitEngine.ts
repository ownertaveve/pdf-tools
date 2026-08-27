import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';

export type SplitMode = 'range' | 'extract-all' | 'every-n';

export interface SplitOptions {
  mode: SplitMode;
  ranges?: string; // e.g. "1-3, 5, 7-10"
  everyN?: number; // e.g. 2
}

/**
 * Parses user range string like "1-3, 5, 7-10" into 0-indexed page indices
 */
export function parsePageRangeString(rangeStr: string, totalPages: number): number[][] {
  const parts = rangeStr.split(',').map((p) => p.trim()).filter(Boolean);
  const result: number[][] = [];

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-');
      const start = parseInt(startStr, 10);
      const end = parseInt(endStr, 10);

      if (!isNaN(start) && !isNaN(end)) {
        const group: number[] = [];
        const min = Math.max(1, Math.min(start, end));
        const max = Math.min(totalPages, Math.max(start, end));

        for (let p = min; p <= max; p++) {
          group.push(p - 1);
        }
        if (group.length > 0) result.push(group);
      }
    } else {
      const page = parseInt(part, 10);
      if (!isNaN(page) && page >= 1 && page <= totalPages) {
        result.push([page - 1]);
      }
    }
  }

  return result;
}

/**
 * Splits a PDF according to mode into either a single Blob (if 1 range) or a ZIP Blob
 */
export async function splitPDF(
  file: File,
  options: SplitOptions,
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string; isZip: boolean }> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = pdfDoc.getPageCount();

  let groups: number[][] = [];

  if (options.mode === 'extract-all') {
    for (let i = 0; i < totalPages; i++) {
      groups.push([i]);
    }
  } else if (options.mode === 'every-n') {
    const n = Math.max(1, options.everyN || 1);
    for (let i = 0; i < totalPages; i += n) {
      const chunk: number[] = [];
      for (let j = i; j < Math.min(totalPages, i + n); j++) {
        chunk.push(j);
      }
      groups.push(chunk);
    }
  } else {
    // Range mode
    groups = parsePageRangeString(options.ranges || `1-${totalPages}`, totalPages);
    if (groups.length === 0) {
      throw new Error('Please enter a valid page range (e.g. 1-3, 5, 7-10)');
    }
  }

  // If only 1 group, return single PDF directly
  if (groups.length === 1) {
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, groups[0]);
    copiedPages.forEach((p) => newPdf.addPage(p));
    const bytes = await newPdf.save();
    return {
      blob: new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }),
      filename: `Taveve-Split-Range.pdf`,
      isZip: false,
    };
  }

  // Multiple files -> Pack into ZIP
  const zip = new JSZip();
  const baseName = file.name.replace(/\.[^/.]+$/, '');

  for (let i = 0; i < groups.length; i++) {
    if (onProgress) onProgress(i + 1, groups.length);

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, groups[i]);
    copiedPages.forEach((p) => newPdf.addPage(p));
    const bytes = await newPdf.save();

    const groupStr = groups[i].map((idx) => idx + 1).join('-');
    const splitFilename = `${baseName}_part_${i + 1}_(pages_${groupStr}).pdf`;
    zip.file(splitFilename, bytes);
  }

  const zipContent = await zip.generateAsync({ type: 'blob' });
  return {
    blob: zipContent,
    filename: `Taveve-${baseName}-Split.zip`,
    isZip: true,
  };
}
