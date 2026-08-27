import * as pdfjsLib from 'pdfjs-dist';

// Set up worker source
if (typeof window !== 'undefined' && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
  // Use official unpkg/cdnjs or Vite worker bundled
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;
}

export interface PDFPageRenderOptions {
  scale?: number;
  rotation?: number;
}

/**
 * Loads a PDF document from File or ArrayBuffer or Blob
 */
export async function loadPDFDocument(source: File | Blob | ArrayBuffer | Uint8Array) {
  let data: Uint8Array;
  if (source instanceof File || source instanceof Blob) {
    const buffer = await source.arrayBuffer();
    data = new Uint8Array(buffer);
  } else if (source instanceof ArrayBuffer) {
    data = new Uint8Array(source);
  } else {
    data = source;
  }

  const loadingTask = pdfjsLib.getDocument({
    data,
    cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/cmaps/`,
    cMapPacked: true,
  });

  return await loadingTask.promise;
}

/**
 * Renders a specific PDF page to an HTMLCanvasElement
 */
export async function renderPDFPageToCanvas(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale = 1.0,
  extraRotation = 0
): Promise<HTMLCanvasElement> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({
    scale,
    rotation: (page.rotate + extraRotation) % 360,
  });

  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);

  const context = canvas.getContext('2d', { alpha: false });
  if (!context) throw new Error('Could not get 2D canvas context');

  // Fill white background
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const renderContext = {
    canvasContext: context,
    viewport,
  };

  await page.render(renderContext).promise;
  return canvas;
}

/**
 * Renders a PDF page to a PNG or JPEG data URL / Blob
 */
export async function renderPDFPageToImage(
  pdfDoc: pdfjsLib.PDFDocumentProxy,
  pageNumber: number,
  scale = 1.5,
  format: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg',
  quality = 0.88,
  extraRotation = 0
): Promise<Blob> {
  const canvas = await renderPDFPageToCanvas(pdfDoc, pageNumber, scale, extraRotation);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Canvas toBlob failed'));
        }
      },
      format,
      quality
    );
  });
}
