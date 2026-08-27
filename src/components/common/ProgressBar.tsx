import React from 'react';
import { Loader2, Cpu } from 'lucide-react';

interface ProgressBarProps {
  progress?: number;
  stage?: string;
  message?: string;
  total?: number;
  current?: number;
  indeterminate?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress = 0,
  stage = 'Memproses Dokumen...',
  message,
  total,
  current,
  indeterminate = false,
}) => {
  const percentage = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <div className="w-full max-w-xl mx-auto p-6 sm:p-10 rounded-3xl bg-white dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border shadow-subtle-xl text-center space-y-6 animate-fade-in">
      <div className="w-16 h-16 rounded-2xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 mx-auto flex items-center justify-center shadow-inner">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>

      <div>
        <h4 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          {stage}
        </h4>

        {message && (
          <p className="text-xs sm:text-sm text-slate-500 dark:text-dark-muted mt-1.5 max-w-md mx-auto">
            {message}
          </p>
        )}

        {current !== undefined && total !== undefined && (
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-dark-elevated text-xs font-mono font-bold text-brand-600 dark:text-brand-400 mt-3 border border-slate-200/60 dark:border-dark-border">
            <span>Item / Halaman</span>
            <span>{current}</span>
            <span>/</span>
            <span>{total}</span>
          </div>
        )}
      </div>

      {/* Sleek Progress Bar Track */}
      <div className="space-y-2">
        <div className="w-full bg-slate-100 dark:bg-dark-elevated h-3.5 rounded-full overflow-hidden border border-slate-200/80 dark:border-dark-border p-0.5">
          {indeterminate ? (
            <div className="h-full bg-brand-500 rounded-full w-1/3 animate-[indeterminate_1.5s_infinite_ease-in-out]" />
          ) : (
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-amber-500 rounded-full transition-all duration-300 ease-out shadow-sm"
              style={{ width: `${percentage}%` }}
            />
          )}
        </div>

        {!indeterminate && (
          <div className="flex justify-between items-center text-xs font-medium text-slate-400 dark:text-dark-muted px-1">
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-brand-500" />
              <span>Engine Browser Lokal</span>
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-200">{percentage}%</span>
          </div>
        )}
      </div>
    </div>
  );
};
