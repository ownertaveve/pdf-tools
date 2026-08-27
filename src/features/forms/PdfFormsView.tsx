import React, { useState } from 'react';
import { FileDropzone } from '../../components/files/FileDropzone';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import { PDFDocument, PDFTextField, PDFCheckBox, PDFDropdown, PDFRadioGroup } from 'pdf-lib';
import { CheckSquare, Save } from 'lucide-react';
import { formatBytes } from '../../lib/files/memory';

interface FormFieldItem {
  name: string;
  type: 'text' | 'checkbox' | 'dropdown' | 'radio' | 'other';
  value: any;
  options?: string[];
}

export const PdfFormsView: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<FormFieldItem[]>([]);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFile = async (files: File[]) => {
    if (!files[0]) return;
    const selected = files[0];
    try {
      const buffer = await selected.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const form = pdfDoc.getForm();
      const docFields = form.getFields();

      if (docFields.length === 0) {
        setErrorMessage('This PDF does not contain interactive AcroForm fields. Please try another fillable PDF.');
        setStatus('error');
        return;
      }

      const parsed: FormFieldItem[] = [];
      for (const field of docFields) {
        const name = field.getName();
        if (field instanceof PDFTextField) {
          parsed.push({ name, type: 'text', value: field.getText() || '' });
        } else if (field instanceof PDFCheckBox) {
          parsed.push({ name, type: 'checkbox', value: field.isChecked() });
        } else if (field instanceof PDFDropdown) {
          parsed.push({
            name,
            type: 'dropdown',
            value: field.getSelected()[0] || '',
            options: field.getOptions(),
          });
        } else {
          parsed.push({ name, type: 'other', value: '' });
        }
      }

      setFile(selected);
      setFields(parsed);
    } catch (err: any) {
      setErrorMessage('Could not load interactive form fields from PDF.');
      setStatus('error');
    }
  };

  const handleSaveForm = async () => {
    if (!file) return;
    setStatus('processing');
    try {
      const buffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
      const form = pdfDoc.getForm();

      for (const f of fields) {
        try {
          if (f.type === 'text') {
            const tf = form.getTextField(f.name);
            tf.setText(f.value || '');
          } else if (f.type === 'checkbox') {
            const cb = form.getCheckBox(f.name);
            if (f.value) cb.check();
            else cb.uncheck();
          } else if (f.type === 'dropdown') {
            const dd = form.getDropdown(f.name);
            if (f.value) dd.select(f.value);
          }
        } catch {
          // ignore individual field mismatch
        }
      }

      const bytes = await pdfDoc.save();
      setResultBlob(new Blob([bytes.buffer as ArrayBuffer], { type: 'application/pdf' }));
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save filled PDF form.');
      setStatus('error');
    }
  };

  const updateFieldVal = (name: string, val: any) => {
    setFields((prev) => prev.map((f) => (f.name === name ? { ...f, value: val } : f)));
  };

  const resetAll = () => {
    setFile(null);
    setFields([]);
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Saving Interactive Form Data..."
        indeterminate={true}
        message="Encoding form field entries into AcroForm dictionary..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="Form Completed & Saved!"
        filename="Taveve-Filled-Form.pdf"
        blob={resultBlob}
        onReset={resetAll}
        details={[{ label: 'Fields Populated', value: `${fields.length} fields` }]}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      {!file ? (
        <FileDropzone
          onFilesSelected={handleFile}
          multiple={false}
          accept={{ 'application/pdf': ['.pdf'] }}
          title="Select a Fillable AcroForm PDF"
          subtitle="Fill out text inputs, checkboxes, and dropdowns directly on-device."
        />
      ) : (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">
                Interactive Form Fields ({fields.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{file.name}</p>
            </div>
            <button
              onClick={resetAll}
              className="text-xs font-semibold text-slate-500 hover:text-orange-500 transition"
            >
              Change PDF
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field) => (
              <div
                key={field.name}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-1.5"
              >
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  {field.name}
                </label>

                {field.type === 'text' && (
                  <input
                    type="text"
                    value={field.value || ''}
                    onChange={(e) => updateFieldVal(field.name, e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                  />
                )}

                {field.type === 'checkbox' && (
                  <label className="flex items-center gap-2 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      checked={!!field.value}
                      onChange={(e) => updateFieldVal(field.name, e.target.checked)}
                      className="w-4 h-4 rounded text-orange-500 focus:ring-orange-500"
                    />
                    <span className="text-xs text-slate-600 dark:text-slate-300">Checked / Enabled</span>
                  </label>
                )}

                {field.type === 'dropdown' && (
                  <select
                    value={field.value || ''}
                    onChange={(e) => updateFieldVal(field.name, e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 dark:text-white"
                  >
                    <option value="">-- Select Option --</option>
                    {field.options?.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={handleSaveForm}
              className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
            >
              <Save className="w-4 h-4" />
              <span>Save & Export Filled PDF</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
