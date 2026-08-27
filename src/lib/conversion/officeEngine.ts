import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import pptxgen from 'pptxgenjs';
import jsPDF from 'jspdf';
import JSZip from 'jszip';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { loadPDFDocument, renderPDFPageToCanvas } from '../pdf/pdfRenderer';
import { extractSelectableText } from '../pdf/pdfOcrEngine';
import html2canvas from 'html2canvas';

/**
 * Convert DOCX file to PDF using Mammoth HTML extraction and jsPDF rendering
 */
export async function convertDocxToPdf(file: File): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const html = `
    <div style="font-family: Arial, sans-serif; font-size: 13px; line-height: 1.6; padding: 20px; color: #1e293b;">
      ${result.value}
    </div>
  `;

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.width = '794px';
  container.style.backgroundColor = '#ffffff';
  container.innerHTML = html;
  document.body.appendChild(container);

  const canvas = await html2canvas(container, { scale: 2, backgroundColor: '#ffffff' });
  document.body.removeChild(container);

  const imgData = canvas.toDataURL('image/jpeg', 0.9);
  const pdf = new jsPDF('p', 'mm', 'a4');
  const imgWidth = 210;
  const pageHeight = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
  heightLeft -= pageHeight;

  while (heightLeft >= 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
    heightLeft -= pageHeight;
  }

  return pdf.output('blob');
}

/**
 * Convert Excel (XLSX, XLS, CSV) spreadsheet to PDF
 */
export async function convertExcelToPdf(file: File): Promise<Blob> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  const htmlTable = XLSX.utils.sheet_to_html(worksheet);

  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-9999px';
  container.style.left = '-9999px';
  container.style.width = '1000px';
  container.style.padding = '24px';
  container.style.backgroundColor = '#ffffff';
  container.innerHTML = `
    <style>
      table { border-collapse: collapse; width: 100%; font-family: sans-serif; font-size: 12px; }
      td, th { border: 1px solid #cbd5e1; padding: 6px 10px; text-align: left; }
    </style>
    <h2 style="font-family: sans-serif; color: #0f172a; margin-bottom: 12px;">${file.name} - ${firstSheetName}</h2>
    ${htmlTable}
  `;
  document.body.appendChild(container);

  const canvas = await html2canvas(container, { scale: 1.8, backgroundColor: '#ffffff' });
  document.body.removeChild(container);

  const imgData = canvas.toDataURL('image/jpeg', 0.9);
  const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape for tables
  const imgWidth = 297;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  pdf.addImage(imgData, 'JPEG', 0, 0, imgWidth, imgHeight);
  return pdf.output('blob');
}

/**
 * Convert PPTX presentation to PDF by extracting slide XML text and creating slides
 */
export async function convertPowerPointToPdf(file: File): Promise<Blob> {
  const zip = new JSZip();
  const zipContent = await zip.loadAsync(await file.arrayBuffer());
  const slideFiles = Object.keys(zipContent.files).filter((name) =>
    name.match(/ppt\/slides\/slide[0-9]+\.xml/)
  );

  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [297, 210],
  });

  if (slideFiles.length === 0) {
    pdf.text(`Presentation: ${file.name}`, 20, 30);
    pdf.text('No standard slides found in package.', 20, 45);
    return pdf.output('blob');
  }

  for (let idx = 0; idx < slideFiles.length; idx++) {
    if (idx > 0) pdf.addPage([297, 210], 'landscape');

    const slideXml = await zipContent.file(slideFiles[idx])?.async('text');
    const parser = new DOMParser();
    const xmlDoc = parser.parseFromString(slideXml || '', 'text/xml');
    const textNodes = xmlDoc.getElementsByTagName('a:t');

    pdf.setFillColor(248, 250, 252);
    pdf.rect(0, 0, 297, 210, 'F');

    pdf.setFontSize(10);
    pdf.setTextColor(148, 163, 184);
    pdf.text(`Slide ${idx + 1} of ${slideFiles.length} — ${file.name}`, 15, 15);

    let y = 35;
    pdf.setTextColor(30, 41, 59);

    if (textNodes.length === 0) {
      pdf.setFontSize(14);
      pdf.text(`Slide ${idx + 1}`, 15, y);
    } else {
      for (let t = 0; t < textNodes.length; t++) {
        const text = textNodes[t].textContent?.trim();
        if (!text) continue;

        if (t === 0) {
          pdf.setFontSize(20);
          pdf.text(text, 15, y);
          y += 15;
        } else {
          pdf.setFontSize(12);
          const lines = pdf.splitTextToSize(text, 260);
          pdf.text(lines, 15, y);
          y += lines.length * 7 + 4;
        }

        if (y > 190) break;
      }
    }
  }

  return pdf.output('blob');
}

/**
 * Convert PDF to PowerPoint (PPTX) - Preserve Appearance Mode
 * Each PDF page becomes a high-res presentation slide
 */
export async function convertPdfToPowerPoint(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const pdfDoc = await loadPDFDocument(file);
  const totalPages = pdfDoc.numPages;

  // @ts-ignore
  const pptx = new pptxgen();
  pptx.layout = 'LAYOUT_WIDE'; // 16:9 widescreen presentation

  for (let i = 1; i <= totalPages; i++) {
    if (onProgress) onProgress(i, totalPages);

    const canvas = await renderPDFPageToCanvas(pdfDoc, i, 1.8);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

    const slide = pptx.addSlide();
    slide.background = { fill: 'FFFFFF' };
    slide.addImage({
      data: dataUrl,
      x: 0,
      y: 0,
      w: '100%',
      h: '100%',
    });
  }

  const pptxBlob = (await pptx.write({ outputType: 'blob' })) as Blob;
  return pptxBlob;
}

/**
 * Convert PDF to Word (.docx) - Structured Text Extraction
 */
export async function convertPdfToDocx(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const text = await extractSelectableText(file, onProgress);
  const paragraphs = text.split('\n').map((line: string) => {
    if (line.startsWith('--- PAGE')) {
      return new Paragraph({
        text: line,
        heading: HeadingLevel.HEADING_2,
      });
    }
    return new Paragraph({
      children: [new TextRun(line)],
    });
  });

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: paragraphs,
      },
    ],
  });

  const buffer = await Packer.toBlob(doc);
  return buffer;
}

/**
 * Convert PDF to Excel (.xlsx) - Tabular extraction
 */
export async function convertPdfToExcel(file: File): Promise<Blob> {
  const text = await extractSelectableText(file);
  const rows = text
    .split('\n')
    .filter((line: string) => line.trim().length > 0)
    .map((line: string) => {
      // Split on multiple spaces or tabs
      return line.split(/\s{2,}|\t/).map((cell: string) => cell.trim());
    });

  const ws = XLSX.utils.aoa_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'PDF_Table_Data');

  const outBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  return new Blob([outBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
