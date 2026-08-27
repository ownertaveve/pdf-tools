import { PDFDocument, degrees } from 'pdf-lib';

export interface PDFFileInfo {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount: number;
  rotation?: number;
}

/**
 * Loads a PDF Document using pdf-lib
 */
export async function loadPdfLibDoc(fileOrBuffer: File | Blob | ArrayBuffer): Promise<PDFDocument> {
  let arrayBuffer: ArrayBuffer;
  if (fileOrBuffer instanceof File || fileOrBuffer instanceof Blob) {
    arrayBuffer = await fileOrBuffer.arrayBuffer();
  } else {
    arrayBuffer = fileOrBuffer;
  }
  return await PDFDocument.load(arrayBuffer, { ignoreEncryption: true });
}

/**
 * Merges multiple PDF files in order into a single PDF Blob
 */
export async function mergePDFs(
  files: File[],
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const mergedPdf = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (onProgress) onProgress(i + 1, files.length);

    const buffer = await file.arrayBuffer();
    const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
    const copiedPages = await mergedPdf.copyPages(doc, doc.getPageIndices());

    copiedPages.forEach((page) => mergedPdf.addPage(page));
  }

  const mergedPdfBytes = await mergedPdf.save();
  return new Blob([mergedPdfBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Rotate pages of a PDF
 */
export async function rotatePDFPages(
  file: File,
  pageRotations: Record<number, number> // pageIndex (0-indexed) -> angle (90, 180, 270)
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  pages.forEach((page, idx) => {
    const rotationToAdd = pageRotations[idx] || 0;
    if (rotationToAdd !== 0) {
      const current = page.getRotation().angle;
      page.setRotation(degrees((current + rotationToAdd) % 360));
    }
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Removes selected page indices from a PDF
 */
export async function removePDFPages(
  file: File,
  pageIndicesToRemove: number[] // 0-indexed
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const totalPages = pdfDoc.getPageCount();

  // Create new PDF with kept pages
  const newPdf = await PDFDocument.create();
  const pagesToKeep = [];

  for (let i = 0; i < totalPages; i++) {
    if (!pageIndicesToRemove.includes(i)) {
      pagesToKeep.push(i);
    }
  }

  if (pagesToKeep.length === 0) {
    throw new Error('You cannot remove all pages from the document.');
  }

  const copiedPages = await newPdf.copyPages(pdfDoc, pagesToKeep);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const bytes = await newPdf.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Extracts specific page indices from a PDF
 */
export async function extractPDFPages(
  file: File,
  pageIndicesToExtract: number[] // 0-indexed
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });

  const newPdf = await PDFDocument.create();
  const copiedPages = await newPdf.copyPages(pdfDoc, pageIndicesToExtract);
  copiedPages.forEach((page) => newPdf.addPage(page));

  const bytes = await newPdf.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Reorders/organizes pages into a custom order with optional rotation
 */
export async function organizePDFPages(
  file: File,
  pageConfigs: { originalIndex: number; rotation: number }[]
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const newPdf = await PDFDocument.create();

  for (const config of pageConfigs) {
    const [copiedPage] = await newPdf.copyPages(pdfDoc, [config.originalIndex]);
    if (config.rotation) {
      const current = copiedPage.getRotation().angle;
      copiedPage.setRotation(degrees((current + config.rotation) % 360));
    }
    newPdf.addPage(copiedPage);
  }

  const bytes = await newPdf.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}
