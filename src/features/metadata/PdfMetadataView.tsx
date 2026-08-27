import React, { useState, useEffect } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { readPDFMetadata, updatePDFMetadata, PDFMetadataInfo } from '../../lib/pdf/pdfMetadataEngine';
import { formatBytes } from '../../lib/files/memory';
import { FileCog, Save, Tag } from 'lucide-react';

export const PdfMetadataView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<PDFMetadataInfo>({});

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const data = await readPDFMetadata(selected);
      setFile(selected);
      setMetadata(data);
    } catch (err: any) {
      setErrorMessage('Could not read PDF metadata. File may be encrypted.');
      setStatus('error');
    }
  };

  const handleSaveMetadata = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const blob = await updatePDFMetadata(file, metadata);
      setResultBlob(blob);
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update metadata.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setMetadata({});
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Updating PDF Metadata Dictionary..."
        indeterminate={true}
        message="Writing info dictionary and updating modification timestamps..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Metadata Updated Successfully!"
        filename="Taveve-Updated-Metadata.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[
          { label: 'Document Title', value: metadata.title || 'Untitled' },
          { label: 'Author', value: metadata.author || 'Not specified' },
        ]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8">
      {!file ? (
        <FileDropzone
          onFilesSelected={handleFile}
          multiple={false}
          accept={{ 'application/pdf': ['.pdf'] }}
          title="Select a PDF to view & edit metadata"
          subtitle="Inspect and change Document Title, Author, Subject, and Keywords."
        />
      ) : (
        <div className="max-w-2xl mx-auto p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Document Metadata
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                {file.name} ({formatBytes(file.size)})
              </p>
            </div>
            <button
              onClick={resetAll}
              className="text-xs font-semibold text-slate-500 hover:text-orange-500 transition"
            >
              Change File
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Title
              </label>
              <input
                type="text"
                value={metadata.title || ''}
                onChange={(e) => setMetadata({ ...metadata, title: e.target.value })}
                placeholder="e.g. Annual Financial Report 2026"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Author
              </label>
              <input
                type="text"
                value={metadata.author || ''}
                onChange={(e) => setMetadata({ ...metadata, author: e.target.value })}
                placeholder="e.g. Jane Doe"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <input
                type="text"
                value={metadata.subject || ''}
                onChange={(e) => setMetadata({ ...metadata, subject: e.target.value })}
                placeholder="e.g. Q3 Summary & Projections"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Keywords (comma separated)
              </label>
              <input
                type="text"
                value={metadata.keywords || ''}
                onChange={(e) => setMetadata({ ...metadata, keywords: e.target.value })}
                placeholder="e.g. finance, report, audit, 2026"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleSaveMetadata}
              className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <Save className="w-4 h-4" />
              <span>Save & Download PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
