import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { HomeView } from '../../pages/HomeView';
import { PrivacyView } from '../../pages/PrivacyView';
import { AboutView } from '../../pages/AboutView';
import { ToolLayout } from '../../components/layout/ToolLayout';
import { getToolByRoute } from '../config/tools';

// Organize
import { MergePdfView } from '../../features/merge/MergePdfView';
import { SplitPdfView } from '../../features/split/SplitPdfView';
import { RemovePagesView } from '../../features/remove-pages/RemovePagesView';
import { ExtractPagesView } from '../../features/extract-pages/ExtractPagesView';
import { OrganizePdfView } from '../../features/organize/OrganizePdfView';
import { RotatePdfView } from '../../features/rotate/RotatePdfView';
import { ScanToPdfView } from '../../features/scan/ScanToPdfView';

// Flagship Image & Convert
import { ImageToPdfView } from '../../features/image-to-pdf/ImageToPdfView';
import { PdfToImageView } from '../../features/pdf-to-image/PdfToImageView';

// Edit
import { WatermarkPdfView } from '../../features/watermark/WatermarkPdfView';
import { AddPageNumbersView } from '../../features/page-numbers/AddPageNumbersView';
import { CropPdfView } from '../../features/crop/CropPdfView';
import { SignPdfView } from '../../features/sign/SignPdfView';
import { PdfFormsView } from '../../features/forms/PdfFormsView';

// Optimize
import { CompressPdfView } from '../../features/compress/CompressPdfView';
import { OcrPdfView } from '../../features/ocr/OcrPdfView';

// Conversion & Office & HTML
import { HtmlToPdfView } from '../../features/html-to-pdf/HtmlToPdfView';
import { OfficeConverterView } from '../../features/office/OfficeConverterView';

// Security & Metadata
import { PdfMetadataView } from '../../features/metadata/PdfMetadataView';
import { SecurityToolView } from '../../features/security/SecurityToolView';

function renderToolPage(route: string, element: React.ReactNode) {
  const tool = getToolByRoute(route);
  if (!tool) return element;
  return <ToolLayout tool={tool}>{element}</ToolLayout>;
}

export const AppRouter: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<HomeView />} />
      <Route path="/privacy" element={<PrivacyView />} />
      <Route path="/about" element={<AboutView />} />

      {/* Organize Tools */}
      <Route path="/merge-pdf" element={renderToolPage('/merge-pdf', <MergePdfView />)} />
      <Route path="/split-pdf" element={renderToolPage('/split-pdf', <SplitPdfView />)} />
      <Route path="/remove-pages" element={renderToolPage('/remove-pages', <RemovePagesView />)} />
      <Route path="/extract-pages" element={renderToolPage('/extract-pages', <ExtractPagesView />)} />
      <Route path="/organize-pdf" element={renderToolPage('/organize-pdf', <OrganizePdfView />)} />
      <Route path="/rotate-pdf" element={renderToolPage('/rotate-pdf', <RotatePdfView />)} />
      <Route path="/scan-to-pdf" element={renderToolPage('/scan-to-pdf', <ScanToPdfView />)} />

      {/* Optimize Tools */}
      <Route path="/compress-pdf" element={renderToolPage('/compress-pdf', <CompressPdfView />)} />
      <Route path="/ocr-pdf" element={renderToolPage('/ocr-pdf', <OcrPdfView />)} />
      <Route path="/repair-pdf" element={renderToolPage('/repair-pdf', <SecurityToolView mode="repair" />)} />

      {/* Convert to PDF */}
      <Route path="/image-to-pdf" element={renderToolPage('/image-to-pdf', <ImageToPdfView />)} />
      <Route path="/word-to-pdf" element={renderToolPage('/word-to-pdf', <OfficeConverterView mode="word-to-pdf" />)} />
      <Route path="/excel-to-pdf" element={renderToolPage('/excel-to-pdf', <OfficeConverterView mode="excel-to-pdf" />)} />
      <Route path="/powerpoint-to-pdf" element={renderToolPage('/powerpoint-to-pdf', <OfficeConverterView mode="powerpoint-to-pdf" />)} />
      <Route path="/html-to-pdf" element={renderToolPage('/html-to-pdf', <HtmlToPdfView />)} />

      {/* Convert from PDF */}
      <Route path="/pdf-to-jpg" element={renderToolPage('/pdf-to-jpg', <PdfToImageView defaultFormat="jpg" />)} />
      <Route path="/pdf-to-png" element={renderToolPage('/pdf-to-png', <PdfToImageView defaultFormat="png" />)} />
      <Route path="/pdf-to-webp" element={renderToolPage('/pdf-to-webp', <PdfToImageView defaultFormat="webp" />)} />
      <Route path="/pdf-to-word" element={renderToolPage('/pdf-to-word', <OfficeConverterView mode="pdf-to-word" />)} />
      <Route path="/pdf-to-powerpoint" element={renderToolPage('/pdf-to-powerpoint', <OfficeConverterView mode="pdf-to-powerpoint" />)} />
      <Route path="/pdf-to-excel" element={renderToolPage('/pdf-to-excel', <OfficeConverterView mode="pdf-to-excel" />)} />
      <Route path="/pdf-to-text" element={renderToolPage('/pdf-to-text', <OfficeConverterView mode="pdf-to-text" />)} />

      {/* Edit PDF */}
      <Route path="/watermark-pdf" element={renderToolPage('/watermark-pdf', <WatermarkPdfView />)} />
      <Route path="/add-page-numbers" element={renderToolPage('/add-page-numbers', <AddPageNumbersView />)} />
      <Route path="/crop-pdf" element={renderToolPage('/crop-pdf', <CropPdfView />)} />
      <Route path="/sign-pdf" element={renderToolPage('/sign-pdf', <SignPdfView />)} />
      <Route path="/pdf-forms" element={renderToolPage('/pdf-forms', <PdfFormsView />)} />

      {/* Security & Metadata */}
      <Route path="/protect-pdf" element={renderToolPage('/protect-pdf', <SecurityToolView mode="protect" />)} />
      <Route path="/unlock-pdf" element={renderToolPage('/unlock-pdf', <SecurityToolView mode="unlock" />)} />
      <Route path="/pdf-metadata" element={renderToolPage('/pdf-metadata', <PdfMetadataView />)} />

      {/* Fallback to Home */}
      <Route path="*" element={<HomeView />} />
    </Routes>
  );
};
