import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, ShieldCheck, AlertCircle, FilePlus } from 'lucide-react';

interface FileDropzoneProps {
  onFilesSelected: (files: File[]) => void;
  accept?: Record<string, string[]>;
  multiple?: boolean;
  maxFiles?: number;
  title?: string;
  subtitle?: string;
  badgeText?: string;
  className?: string;
}

export const FileDropzone: React.FC<FileDropzoneProps> = ({
  onFilesSelected,
  accept = { 'application/pdf': ['.pdf'] },
  multiple = true,
  maxFiles = 50,
  title = 'Pilih atau seret dokumen Anda ke sini',
  subtitle = 'File tetap 100% tersimpan di memori perangkat Anda. Tanpa pengunggahan ke server.',
  badgeText = 'Jaminan Privasi • Engine Pemrosesan Lokal',
  className = '',
}) => {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesSelected(acceptedFiles);
      }
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    onDrop,
    accept,
    multiple,
    maxFiles,
  });

  return (
    <div className={`w-full ${className}`}>
      <div
        {...getRootProps()}
        className={`group relative flex flex-col items-center justify-center p-8 sm:p-14 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 text-center ${
          isDragActive
            ? 'border-brand-500 bg-brand-500/[0.08] dark:bg-brand-500/10 scale-[0.99] shadow-orange-glow'
            : 'border-slate-300 dark:border-dark-border bg-white dark:bg-dark-surface/60 hover:border-brand-500/80 hover:bg-brand-500/[0.02] dark:hover:bg-brand-500/[0.04] shadow-subtle-sm hover:shadow-subtle-md'
        }`}
      >
        <input {...getInputProps()} />

        {/* Top Trust Badge */}
        <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-emerald-600 dark:text-emerald-400 text-xs font-semibold mb-6 shadow-subtle-sm transition-transform group-hover:scale-105">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>{badgeText}</span>
        </div>

        {/* Center Animated Icon Container */}
        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white transition-all duration-300 shadow-inner">
          <UploadCloud className="w-8 h-8 sm:w-10 sm:h-10 transition-transform group-hover:-translate-y-0.5" />
        </div>

        {/* Text Details */}
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          {isDragActive ? 'Lepaskan file untuk mulai memproses' : title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-dark-muted mt-2 max-w-md leading-relaxed">
          {subtitle}
        </p>

        {/* CTA Button */}
        <div className="mt-8">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white font-bold text-sm shadow-brand-500/20 hover:shadow-brand-500/35 shadow-lg group-hover:shadow-brand-500/40 transition-all duration-200"
          >
            <FilePlus className="w-4 h-4" />
            <span>Pilih File</span>
          </button>
        </div>
      </div>

      {/* File Rejections Error Alert */}
      {fileRejections.length > 0 && (
        <div className="mt-4 p-4 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-start gap-3 shadow-subtle-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>
            <div className="font-bold text-sm">File tidak didukung atau tidak valid:</div>
            <ul className="mt-1 list-disc list-inside space-y-0.5">
              {fileRejections.map(({ file, errors }) => (
                <li key={file.name}>
                  <span className="font-semibold">{file.name}</span>: {errors.map((e) => e.message).join(', ')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
