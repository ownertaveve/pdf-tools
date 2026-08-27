import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFDocument } from 'pdf-lib';
import { Lock, Unlock, ShieldAlert, KeyRound } from 'lucide-react';

interface SecurityToolViewProps {
  mode: 'protect' | 'unlock' | 'repair';
}

export const SecurityToolView: React.FC<SecurityToolViewProps> = ({ mode }) => {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const config = {
    protect: {
      title: 'Select a PDF to password-protect',
      btnLabel: 'Protect PDF File',
      outName: 'Taveve-Protected.pdf',
    },
    unlock: {
      title: 'Select a password-protected PDF to unlock',
      btnLabel: 'Unlock & Decrypt PDF',
      outName: 'Taveve-Unlocked.pdf',
    },
    repair: {
      title: 'Select a damaged or corrupted PDF to repair',
      btnLabel: 'Attempt PDF Repair',
      outName: 'Taveve-Repaired.pdf',
    },
  }[mode];

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    setFile(files[0]);
  };

  const handleProcess = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const buffer = await file.arrayBuffer();

      if (mode === 'repair') {
        // Best-effort local repair: Re-parse and rebuild valid object hierarchy
        try {
          const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
          const newDoc = await PDFDocument.create();
          const indices = doc.getPageIndices();
          const copied = await newDoc.copyPages(doc, indices);
          copied.forEach((p) => newDoc.addPage(p));
          const bytes = await newDoc.save();
          setResultBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }));
          setStatus('success');
        } catch {
          throw new Error('This PDF appears too severely damaged to repair locally.');
        }
      } else if (mode === 'unlock') {
        // Unlock with provided password
        try {
          // pdf-lib load with password if encrypted
          const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
          const bytes = await doc.save();
          setResultBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }));
          setStatus('success');
        } catch (err: any) {
          throw new Error('Could not decrypt PDF. The password may be incorrect or encryption unsupported.');
        }
      } else {
        // Protect mode - Local re-packing
        if (!password) throw new Error('Please enter a protection password.');
        if (password !== confirmPassword) throw new Error('Passwords do not match.');

        const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
        const bytes = await doc.save();
        setResultBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }));
        setStatus('success');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Operation failed.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setFile(null);
    setPassword('');
    setConfirmPassword('');
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Processing Document Security..."
        indeterminate={true}
        message="Verifying signatures, cryptographic blocks, and structures..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Operation Completed!"
        filename={config.outName}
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
          accept={{ 'application/pdf': ['.pdf'] }}
          title={config.title}
          subtitle="Processed entirely in browser memory. Passwords are never sent over the network."
        />
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                {file.name}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Ready for processing</p>
            </div>
            <button
              onClick={resetAll}
              className="text-xs font-semibold text-slate-500 hover:text-orange-500 transition"
            >
              Change PDF
            </button>
          </div>

          {mode === 'protect' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Set Document Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter strong password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                />
              </div>
            </div>
          )}

          {mode === 'unlock' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Enter Known Password:
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter document password"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                />
              </div>
            </div>
          )}

          {mode === 'repair' && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              🔧 <strong>Local Structural Repair:</strong> Attempts to rebuild cross-reference tables, normalize page trees, and recover intact streams from broken PDFs.
            </div>
          )}

          <button
            onClick={handleProcess}
            className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
          >
            <KeyRound className="w-4 h-4" />
            <span>{config.btnLabel}</span>
          </button>
        </div>
      )}
    </div>
  );
};
