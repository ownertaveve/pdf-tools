import jsPDF from 'jspdf';

export type PageSize = 'a4' | 'fit' | 'letter' | 'legal' | 'a3' | 'a5';
export type PageOrientation = 'auto' | 'portrait' | 'landscape';
export type PageMargin = 'none' | 'small' | 'medium' | 'large';
export type ImageFit = 'fit' | 'fill';

export interface ImageToPdfSettings {
  pageSize: PageSize;
  orientation: PageOrientation;
  margin: PageMargin;
  imageFit: ImageFit;
  quality: 'high' | 'balanced' | 'small';
}

export interface ImageItem {
  id: string;
  file: File;
  name: string;
  size: number;
  width?: number;
  height?: number;
  previewUrl: string;
  rotation?: number;
}

const MARGIN_MAP: Record<PageMargin, number> = {
  none: 0,
  small: 5,
  medium: 10,
  large: 15,
};

const PAGE_DIMENSIONS_MM: Record<string, { width: number; height: number }> = {
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
  a5: { width: 148, height: 210 },
  letter: { width: 215.9, height: 279.4 },
  legal: { width: 215.9, height: 355.6 },
};

/**
 * Loads an HTMLImageElement safely from URL or File
 */
function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image element'));
    img.src = src;
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Encodes image to canvas with optional downscaling and quality compression
 */
async function processImageCanvas(
  img: HTMLImageElement,
  qualityMode: 'high' | 'balanced' | 'small',
  rotation = 0
): Promise<{ dataUrl: string; width: number; height: number }> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Could not get canvas 2d context');

  let width = img.naturalWidth || img.width || 800;
  let height = img.naturalHeight || img.height || 600;

  // Max dimension limits according to quality mode to prevent OOM
  const maxDim = qualityMode === 'high' ? 3200 : qualityMode === 'balanced' ? 2200 : 1400;
  if (width > maxDim || height > maxDim) {
    if (width > height) {
      height = Math.round((height * maxDim) / width);
      width = maxDim;
    } else {
      width = Math.round((width * maxDim) / height);
      height = maxDim;
    }
  }

  const isRotated90 = (rotation % 180) !== 0;
  canvas.width = isRotated90 ? height : width;
  canvas.height = isRotated90 ? width : height;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(img, -width / 2, -height / 2, width, height);
  ctx.restore();

  const compressionQuality = qualityMode === 'high' ? 0.92 : qualityMode === 'balanced' ? 0.82 : 0.65;
  const dataUrl = canvas.toDataURL('image/jpeg', compressionQuality);

  return {
    dataUrl,
    width: canvas.width,
    height: canvas.height,
  };
}

/**
 * Flagship Image to PDF Converter
 */
export async function convertImagesToPdf(
  images: ImageItem[],
  settings: ImageToPdfSettings,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  if (images.length === 0) {
    throw new Error('No images provided for PDF conversion.');
  }

  let pdf: jsPDF | null = null;
  const marginMm = MARGIN_MAP[settings.margin];

  for (let i = 0; i < images.length; i++) {
    const item = images[i];
    if (onProgress) onProgress(i + 1, images.length);

    let imgElement: HTMLImageElement;
    try {
      imgElement = await loadImageElement(item.previewUrl);
    } catch {
      const dataUrl = await readFileAsDataUrl(item.file);
      imgElement = await loadImageElement(dataUrl);
    }

    const { dataUrl, width: imgPxW, height: imgPxH } = await processImageCanvas(
      imgElement,
      settings.quality,
      item.rotation || 0
    );

    const imgRatio = imgPxW / imgPxH;

    // Calculate Page Format & Orientation
    let pageW = 210;
    let pageH = 297;
    let pageOrientation: 'portrait' | 'landscape' = 'portrait';

    if (settings.pageSize === 'fit') {
      const mmPerPx = 0.264583;
      pageW = imgPxW * mmPerPx + marginMm * 2;
      pageH = imgPxH * mmPerPx + marginMm * 2;
      pageOrientation = pageW >= pageH ? 'landscape' : 'portrait';
    } else {
      const baseDim = PAGE_DIMENSIONS_MM[settings.pageSize] || PAGE_DIMENSIONS_MM.a4;
      if (settings.orientation === 'auto') {
        pageOrientation = imgRatio > 1 ? 'landscape' : 'portrait';
      } else {
        pageOrientation = settings.orientation;
      }

      if (pageOrientation === 'landscape') {
        pageW = Math.max(baseDim.width, baseDim.height);
        pageH = Math.min(baseDim.width, baseDim.height);
      } else {
        pageW = Math.min(baseDim.width, baseDim.height);
        pageH = Math.max(baseDim.width, baseDim.height);
      }
    }

    // Initialize or add new page
    if (i === 0) {
      pdf = new jsPDF({
        orientation: pageOrientation,
        unit: 'mm',
        format: settings.pageSize === 'fit' ? [pageW, pageH] : [pageW, pageH],
      });
    } else if (pdf) {
      pdf.addPage([pageW, pageH], pageOrientation);
    }

    if (!pdf) throw new Error('jsPDF initialization failed');

    // Calculate Drawing Bounds
    const availW = Math.max(1, pageW - marginMm * 2);
    const availH = Math.max(1, pageH - marginMm * 2);
    const availRatio = availW / availH;

    let drawW = availW;
    let drawH = availH;
    let drawX = marginMm;
    let drawY = marginMm;

    if (settings.imageFit === 'fit') {
      if (imgRatio > availRatio) {
        drawW = availW;
        drawH = availW / imgRatio;
        drawY = marginMm + (availH - drawH) / 2;
      } else {
        drawH = availH;
        drawW = availH * imgRatio;
        drawX = marginMm + (availW - drawW) / 2;
      }
    } else {
      drawW = availW;
      drawH = availH;
    }

    pdf.addImage(dataUrl, 'JPEG', drawX, drawY, drawW, drawH, undefined, 'FAST');
  }

  if (!pdf) throw new Error('Could not generate PDF');
  return pdf.output('blob');
}
