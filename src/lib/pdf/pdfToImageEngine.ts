import JSZip from 'jszip';
import { loadPDFDocument, renderPDFPageToImage } from '../../lib/pdf/pdfRenderer';

export type OutputImageFormat = 'jpg' | 'png' | 'webp';

export interface PdfToImageOptions {
  format: OutputImageFormat;
  quality?: number; // 0.1 - 1.0
  scale?: number; // 1.0 - 3.0 (DPI resolution)
  pageIndices?: number[]; // 0-indexed
}

export async function convertPdfToImages(
  file: File,
  options: PdfToImageOptions,
  onProgress?: (current: number, total: number) => void
): Promise<{ blob: Blob; filename: string; isZip: boolean }> {
  const pdfDoc = await loadPDFDocument(file);
  const totalPages = pdfDoc.numPages;

  const pagesToRender =
    options.pageIndices && options.pageIndices.length > 0
      ? options.pageIndices
      : Array.from({ length: totalPages }, (_, i) => i);

  const mimeType =
    options.format === 'jpg'
      ? 'image/jpeg'
      : options.format === 'png'
      ? 'image/png'
      : 'image/webp';

  const ext = options.format === 'jpg' ? 'jpg' : options.format;
  const baseName = file.name.replace(/\.[^/.]+$/, '');

  // If single page, download image directly
  if (pagesToRender.length === 1) {
    const pageNum = pagesToRender[0] + 1;
    if (onProgress) onProgress(1, 1);
    const imgBlob = await renderPDFPageToImage(
      pdfDoc,
      pageNum,
      options.scale || 2.0,
      mimeType,
      options.quality || 0.9
    );
    return {
      blob: imgBlob,
      filename: `${baseName}_page_${pageNum}.${ext}`,
      isZip: false,
    };
  }

  // Multiple pages -> ZIP archive
  const zip = new JSZip();

  for (let i = 0; i < pagesToRender.length; i++) {
    const pageIndex = pagesToRender[i];
    const pageNum = pageIndex + 1;
    if (onProgress) onProgress(i + 1, pagesToRender.length);

    const imgBlob = await renderPDFPageToImage(
      pdfDoc,
      pageNum,
      options.scale || 1.8,
      mimeType,
      options.quality || 0.88
    );

    zip.file(`${baseName}_page_${pageNum}.${ext}`, imgBlob);
  }

  const zipBlob = await zip.generateAsync({ type: 'blob' });
  return {
    blob: zipBlob,
    filename: `Taveve-${baseName}-${ext.toUpperCase()}.zip`,
    isZip: true,
  };
}
