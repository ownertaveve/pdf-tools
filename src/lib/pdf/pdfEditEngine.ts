import { PDFDocument, rgb, degrees, StandardFonts } from 'pdf-lib';

export type WatermarkPosition =
  | 'center'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'tiled';

export interface WatermarkOptions {
  type: 'text' | 'image';
  text?: string;
  imageFile?: File;
  color?: string; // hex
  opacity?: number; // 0.1 - 1.0
  rotation?: number; // 0, 45, -45, etc
  fontSize?: number;
  scale?: number; // 0.1 - 2.0
  position: WatermarkPosition;
}

export type PageNumberPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

export type PageNumberFormat =
  | 'number' // "1"
  | 'page-n' // "Page 1"
  | 'n-of-total' // "1 / 15"
  | 'page-n-of-total'; // "Page 1 of 15"

export interface PageNumberOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startNumber: number;
  fontSize: number;
  margin: number;
  color: string;
}

/**
 * Add Watermark (Text or Image) to PDF
 */
export async function applyWatermark(
  file: File,
  options: WatermarkOptions
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let embeddedImage: any = null;
  if (options.type === 'image' && options.imageFile) {
    const imgBytes = await options.imageFile.arrayBuffer();
    if (options.imageFile.type.includes('png')) {
      embeddedImage = await pdfDoc.embedPng(imgBytes);
    } else {
      embeddedImage = await pdfDoc.embedJpg(imgBytes);
    }
  }

  // Parse color hex to rgb (0..1)
  const hex = (options.color || '#F97316').replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255 || 0.9;
  const g = parseInt(hex.substring(2, 4), 16) / 255 || 0.4;
  const b = parseInt(hex.substring(4, 6), 16) / 255 || 0.1;

  const opacity = options.opacity !== undefined ? options.opacity : 0.35;
  const rotationAngle = options.rotation !== undefined ? options.rotation : 45;

  pages.forEach((page) => {
    const { width, height } = page.getSize();

    if (options.type === 'text' && options.text) {
      const text = options.text;
      const fontSize = options.fontSize || 40;
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      const textHeight = font.heightAtSize(fontSize);

      if (options.position === 'center') {
        page.drawText(text, {
          x: width / 2 - (textWidth / 2) * Math.cos((rotationAngle * Math.PI) / 180),
          y: height / 2,
          size: fontSize,
          font,
          color: rgb(r, g, b),
          opacity,
          rotate: degrees(rotationAngle),
        });
      } else if (options.position === 'tiled') {
        const stepX = width / 2;
        const stepY = height / 3;
        for (let x = 50; x < width; x += stepX) {
          for (let y = 50; y < height; y += stepY) {
            page.drawText(text, {
              x,
              y,
              size: fontSize * 0.7,
              font,
              color: rgb(r, g, b),
              opacity: opacity * 0.7,
              rotate: degrees(rotationAngle),
            });
          }
        }
      } else {
        // Corners
        let x = 40;
        let y = 40;
        if (options.position.includes('right')) x = width - textWidth - 40;
        if (options.position.includes('top')) y = height - textHeight - 40;

        page.drawText(text, {
          x,
          y,
          size: fontSize,
          font,
          color: rgb(r, g, b),
          opacity,
          rotate: degrees(0),
        });
      }
    } else if (embeddedImage) {
      const imgScale = (options.scale || 0.5) * 0.5;
      const imgWidth = embeddedImage.width * imgScale;
      const imgHeight = embeddedImage.height * imgScale;

      let x = (width - imgWidth) / 2;
      let y = (height - imgHeight) / 2;

      if (options.position === 'top-left') {
        x = 40;
        y = height - imgHeight - 40;
      } else if (options.position === 'top-right') {
        x = width - imgWidth - 40;
        y = height - imgHeight - 40;
      } else if (options.position === 'bottom-left') {
        x = 40;
        y = 40;
      } else if (options.position === 'bottom-right') {
        x = width - imgWidth - 40;
        y = 40;
      }

      page.drawImage(embeddedImage, {
        x,
        y,
        width: imgWidth,
        height: imgHeight,
        opacity,
        rotate: degrees(rotationAngle),
      });
    }
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Add Page Numbers to PDF
 */
export async function addPageNumbersToPDF(
  file: File,
  options: PageNumberOptions
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

  // Color hex to rgb
  const hex = (options.color || '#334155').replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255 || 0.2;
  const g = parseInt(hex.substring(2, 4), 16) / 255 || 0.2;
  const b = parseInt(hex.substring(4, 6), 16) / 255 || 0.2;

  pages.forEach((page, index) => {
    const pageNum = index + options.startNumber;
    let label = `${pageNum}`;

    if (options.format === 'page-n') label = `Page ${pageNum}`;
    else if (options.format === 'n-of-total') label = `${pageNum} / ${totalPages + options.startNumber - 1}`;
    else if (options.format === 'page-n-of-total') label = `Page ${pageNum} of ${totalPages + options.startNumber - 1}`;

    const { width, height } = page.getSize();
    const fontSize = options.fontSize || 10;
    const textWidth = font.widthOfTextAtSize(label, fontSize);
    const margin = options.margin || 20;

    let x = margin;
    let y = margin;

    // Horizontal
    if (options.position.includes('center')) {
      x = (width - textWidth) / 2;
    } else if (options.position.includes('right')) {
      x = width - textWidth - margin;
    }

    // Vertical
    if (options.position.includes('top')) {
      y = height - fontSize - margin;
    }

    page.drawText(label, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(r, g, b),
    });
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Crop PDF Margins
 */
export async function cropPdfPages(
  file: File,
  cropPct: { top: number; bottom: number; left: number; right: number }
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  pages.forEach((page) => {
    const { width, height } = page.getSize();
    const cropL = (width * cropPct.left) / 100;
    const cropR = (width * cropPct.right) / 100;
    const cropT = (height * cropPct.top) / 100;
    const cropB = (height * cropPct.bottom) / 100;

    const newX = cropL;
    const newY = cropB;
    const newW = width - cropL - cropR;
    const newH = height - cropT - cropB;

    if (newW > 10 && newH > 10) {
      page.setCropBox(newX, newY, newW, newH);
    }
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}

/**
 * Sign PDF with canvas drawing image overlay
 */
export async function signPdfDocument(
  file: File,
  signaturePngBlob: Blob,
  placement: { pageIndex: number; xPct: number; yPct: number; widthPct: number }
): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = pdfDoc.getPages();

  const targetPage = pages[placement.pageIndex] || pages[0];
  const { width, height } = targetPage.getSize();

  const sigBytes = await signaturePngBlob.arrayBuffer();
  let sigImage;
  try {
    sigImage = await pdfDoc.embedPng(sigBytes);
  } catch {
    sigImage = await pdfDoc.embedJpg(sigBytes);
  }

  const sigWidth = (width * placement.widthPct) / 100;
  const sigHeight = (sigWidth / sigImage.width) * sigImage.height;

  const sigX = (width * placement.xPct) / 100;
  const sigY = (height * (100 - placement.yPct)) / 100 - sigHeight;

  targetPage.drawImage(sigImage, {
    x: Math.max(0, sigX),
    y: Math.max(0, sigY),
    width: sigWidth,
    height: sigHeight,
  });

  const bytes = await pdfDoc.save();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' });
}
