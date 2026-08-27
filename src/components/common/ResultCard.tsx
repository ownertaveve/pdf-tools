import React from 'react';
import { Download, RotateCcw, CheckCircle2, FileText, ShieldCheck } from 'lucide-react';
import { formatBytes, triggerDownload } from '../../lib/files/memory';
import { Button } from './UIComponents';

interface ResultCardProps {
  title?: string;
  filename: string;
  blob: Blob;
  onReset: () => void;
  primaryActionLabel?: string;
  details?: { label: string; value: string }[];
  previewUrl?: string;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  title = 'Dokumen Siap Diunduh!',
  filename,
  blob,
  onReset,
  primaryActionLabel = 'Unduh File',
  details = [],
}) => {
  const handleDownload = () => {
    triggerDownload(blob, filename);
  };

  return (
    <div className="w-full max-w-xl mx-auto p-6 sm:p-10 rounded-3xl bg-white dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border shadow-subtle-xl text-center animate-zoom-in space-y-6">
      {/* Success Badge Icon */}
      <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 mx-auto flex items-center justify-center shadow-inner">
        <CheckCircle2 className="w-9 h-9" />
      </div>

      <div>
        <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-dark-muted mt-1.5">
          Diproses secara lokal di perangkat Anda. Siap disimpan dengan aman.
        </p>
      </div>

      {/* File summary card */}
      <div className="p-4 rounded-2xl bg-slate-50 dark:bg-dark-elevated border border-slate-200/80 dark:border-dark-border flex items-center justify-between text-left shadow-subtle-sm">
        <div className="flex items-center gap-3.5 overflow-hidden">
          <div className="w-11 h-11 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div className="overflow-hidden">
            <div className="font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
              {filename}
            </div>
            <div className="text-xs text-slate-400 font-mono mt-0.5">
              Ukuran: {formatBytes(blob.size)}
            </div>
          </div>
        </div>
      </div>

      {/* Details grid */}
      {details.length > 0 && (
        <div className="grid grid-cols-2 gap-2 text-left">
          {details.map((d, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-slate-50/70 dark:bg-dark-subtle border border-slate-200/60 dark:border-dark-border text-xs"
            >
              <div className="text-slate-400 dark:text-dark-muted text-[11px] font-medium">{d.label}</div>
              <div className="font-bold text-slate-800 dark:text-slate-200 mt-0.5 truncate">{d.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Primary & Reset Actions */}
      <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
        <Button
          onClick={handleDownload}
          size="lg"
          variant="primary"
          className="w-full sm:flex-1"
          leftIcon={<Download className="w-4 h-4" />}
        >
          {primaryActionLabel}
        </Button>

        <Button
          onClick={onReset}
          size="lg"
          variant="outline"
          className="w-full sm:w-auto"
          leftIcon={<RotateCcw className="w-4 h-4" />}
        >
          Mulai Lagi
        </Button>
      </div>

      <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
        <ShieldCheck className="w-4 h-4" />
        <span>Diproses 100% di memori perangkat lokal</span>
      </div>
    </div>
  );
};
