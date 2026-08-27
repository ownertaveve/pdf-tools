import { createWorker } from 'tesseract.js';
import { loadPDFDocument, renderPDFPageToCanvas } from './pdfRenderer';

export type OcrLanguage = 'eng' | 'ind' | 'eng+ind';

export interface OcrPageResult {
  pageNumber: number;
  text: string;
}

/**
 * Optical Character Recognition on PDF pages using Tesseract WASM Worker
 */
export async function runOcrOnPdf(
  file: File,
  language: OcrLanguage = 'eng',
  onProgress?: (current: number, total: number, message: string) => void
): Promise<{ text: string; pages: OcrPageResult[] }> {
  const pdfDoc = await loadPDFDocument(file);
  const totalPages = pdfDoc.numPages;

  if (onProgress) onProgress(0, totalPages, 'Initializing OCR language engine...');
  const worker = await createWorker(language);

  const results: OcrPageResult[] = [];

  for (let i = 1; i <= totalPages; i++) {
    if (onProgress) onProgress(i, totalPages, `Recognizing text on page ${i} of ${totalPages}...`);

    const canvas = await renderPDFPageToCanvas(pdfDoc, i, 2.0); // 2.0 scale for sharp OCR recognition
    const ret = await worker.recognize(canvas);
    results.push({
      pageNumber: i,
      text: ret.data.text.trim(),
    });
  }

  await worker.terminate();

  const fullText = results
    .map((r) => `--- PAGE ${r.pageNumber} ---\n\n${r.text}`)
    .join('\n\n\n');

  return {
    text: fullText,
    pages: results,
  };
}

/**
 * Extract simple selectable text stream directly without OCR (PDF to Text)
 */
export async function extractSelectableText(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<string> {
  const pdfDoc = await loadPDFDocument(file);
  const totalPages = pdfDoc.numPages;
  const pageTexts: string[] = [];

  for (let i = 1; i <= totalPages; i++) {
    if (onProgress) onProgress(i, totalPages);
    const page = await pdfDoc.getPage(i);
    const textContent = await page.getTextContent();
    const strings = textContent.items.map((item: any) => item.str || '');
    pageTexts.push(`--- PAGE ${i} ---\n\n` + strings.join(' '));
  }

  return pageTexts.join('\n\n\n');
}
