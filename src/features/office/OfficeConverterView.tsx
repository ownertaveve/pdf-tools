import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import {
  convertDocxToPdf,
  convertExcelToPdf,
  convertPowerPointToPdf,
  convertPdfToPowerPoint,
  convertPdfToDocx,
  convertPdfToExcel,
} from '../../lib/conversion/officeEngine';
import { extractSelectableText } from '../../lib/pdf/pdfOcrEngine';
import { Sparkles, FileText, Presentation, FileSpreadsheet } from 'lucide-react';

export type OfficeMode =
  | 'word-to-pdf'
  | 'excel-to-pdf'
  | 'powerpoint-to-pdf'
  | 'pdf-to-word'
  | 'pdf-to-powerpoint'
  | 'pdf-to-excel'
  | 'pdf-to-text';

interface OfficeConverterViewProps {
  mode: OfficeMode;
}

export const OfficeConverterView: React.FC<OfficeConverterViewProps> = ({ mode }) => {
  const [file, setFile] = useState<File | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, percentage: 0 });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [outFilename, setOutFilename] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const getConfig = (): {
    title: string;
    accept: Record<string, string[]>;
    outExt: string;
    label: string;
  } => {
    switch (mode) {
      case 'word-to-pdf':
        return {
          title: 'Select a Word document (.docx)',
          accept: { 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'] },
          outExt: 'pdf',
          label: 'Convert Word to PDF',
        };
      case 'excel-to-pdf':
        return {
          title: 'Select an Excel spreadsheet (.xlsx, .csv)',
          accept: {
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
            'text/csv': ['.csv'],
          },
          outExt: 'pdf',
          label: 'Convert Excel to PDF',
        };
      case 'powerpoint-to-pdf':
        return {
          title: 'Select a PowerPoint presentation (.pptx)',
          accept: { 'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'] },
          outExt: 'pdf',
          label: 'Convert PPTX to PDF',
        };
      case 'pdf-to-word':
        return {
          title: 'Select a PDF to convert to Word (.docx)',
          accept: { 'application/pdf': ['.pdf'] },
          outExt: 'docx',
          label: 'Convert PDF to DOCX',
        };
      case 'pdf-to-powerpoint':
        return {
          title: 'Select a PDF to convert to PowerPoint (.pptx)',
          accept: { 'application/pdf': ['.pdf'] },
          outExt: 'pptx',
          label: 'Convert PDF to Slides',
        };
      case 'pdf-to-excel':
        return {
          title: 'Select a PDF with tables to convert to Excel (.xlsx)',
          accept: { 'application/pdf': ['.pdf'] },
          outExt: 'xlsx',
          label: 'Extract Tables to Excel',
        };
      case 'pdf-to-text':
      default:
        return {
          title: 'Select a PDF to extract plain text (.txt)',
          accept: { 'application/pdf': ['.pdf'] },
          outExt: 'txt',
          label: 'Extract Selectable Text',
        };
    }
  };

  const config = getConfig();

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    setFile(selected);
  };

  const handleProcess = async () => {
    if (!file) return;
    setStatus('processing');
    const baseName = file.name.replace(/\.[^/.]+$/, '');

    try {
      let blob: Blob;
      if (mode === 'word-to-pdf') {
        blob = await convertDocxToPdf(file);
      } else if (mode === 'excel-to-pdf') {
        blob = await convertExcelToPdf(file);
      } else if (mode === 'powerpoint-to-pdf') {
        blob = await convertPowerPointToPdf(file);
      } else if (mode === 'pdf-to-powerpoint') {
        blob = await convertPdfToPowerPoint(file, (current, total) => {
          setProgress({ current, total, percentage: Math.round((current / total) * 100) });
        });
      } else if (mode === 'pdf-to-word') {
        blob = await convertPdfToDocx(file);
      } else if (mode === 'pdf-to-excel') {
        blob = await convertPdfToExcel(file);
      } else if (mode === 'pdf-to-text') {
        const text = await extractSelectableText(file, (current, total) => {
          setProgress({ current, total, percentage: Math.round((current / total) * 100) });
        });
        blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      } else {
        throw new Error('Conversion mode not supported.');
      }

      setOutFilename(`Taveve-${baseName}.${config.outExt}`);
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to convert document.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Processing Document Conversion..."
        progress={progress.percentage}
        indeterminate={progress.total === 0}
        message="Parsing structured content and generating output stream..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Conversion Finished!"
        filename={outFilename}
        blob={resultBlob}
        onReset={resetAll}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      {!file ? (
        <FileDropzone
          onFilesSelected={handleFile}
          multiple={false}
          accept={config.accept}
          title={config.title}
          subtitle="Processed entirely in client memory without external server conversion."
        />
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Ready for client-side conversion</p>
            </div>
            <button
              onClick={resetAll}
              className="text-xs font-semibold text-slate-500 hover:text-orange-500 transition"
            >
              Change File
            </button>
          </div>

          <div className="p-4 rounded-xl bg-orange-50 dark:bg-orange-950/30 border border-orange-200 dark:border-orange-900/40 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            ✨ <strong>Local Engine Notice:</strong> Document structures, font styling, and slide assets are rendered client-side.
          </div>

          <button
            onClick={handleProcess}
            className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>{config.label}</span>
          </button>
        </div>
      )}
    </div>
  );
};
