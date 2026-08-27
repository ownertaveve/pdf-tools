import React, { useState } from 'react';
import { ProgressBar } from '../../components/common/ProgressBar';
import { ResultCard } from '../../components/common/ResultCard';
import { ErrorState } from '../../components/common/ErrorState';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Code, Sparkles, Upload } from 'lucide-react';

export const HtmlToPdfView: React.FC = () => {
  const [htmlContent, setHtmlContent] = useState<string>(`<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: sans-serif; padding: 24px; color: #1e293b; }
    h1 { color: #ea580c; border-bottom: 2px solid #ea580c; padding-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; }
    th { background-color: #f8fafc; font-weight: bold; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; }
  </style>
</head>
<body>
  <h1>Taveve Invoice / Report</h1>
  <p>Rendered directly into PDF with custom CSS typography and table styling.</p>
  <table>
    <tr><th>Item Description</th><th>Qty</th><th>Price</th><th>Total</th></tr>
    <tr><td>Web Document Processing Engine</td><td>1</td><td>$250.00</td><td>$250.00</td></tr>
    <tr><td>Client-Side Privacy Module</td><td>1</td><td>$150.00</td><td>$150.00</td></tr>
    <tr><td><strong>Grand Total</strong></td><td></td><td></td><td><strong>$400.00</strong></td></tr>
  </table>
  <div class="footer">Generated safely in browser memory without server processing.</div>
</body>
</html>`);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === 'string') {
        setHtmlContent(event.target.result);
      }
    };
    reader.readAsText(file);
  };

  const handleConvert = async () => {
    setStatus('processing');
    try {
      // Create sandboxed render iframe/div
      const container = document.createElement('div');
      container.style.position = 'fixed';
      container.style.top = '-9999px';
      container.style.left = '-9999px';
      container.style.width = '794px'; // ~ A4 width at 96 DPI
      container.style.backgroundColor = '#ffffff';
      container.innerHTML = htmlContent;
      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      document.body.removeChild(container);

      const imgData = canvas.toDataURL('image/jpeg', 0.92);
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

      setResultBlob(pdf.output('blob'));
      setStatus('success');
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to render HTML to PDF.');
      setStatus('error');
    }
  };

  const resetAll = () => {
    setStatus('idle');
    setResultBlob(null);
    setErrorMessage('');
  };

  if (status === 'processing') {
    return (
      <ProgressBar
        stage="Rendering HTML & CSS to PDF..."
        indeterminate={true}
        message="Parsing DOM tree, applying stylesheets, and rasterizing vectors..."
      />
    );
  }

  if (status === 'success' && resultBlob) {
    return (
      <ResultCard
        title="HTML Converted to PDF!"
        filename="Taveve-Html-Document.pdf"
        blob={resultBlob}
        onReset={resetAll}
      />
    );
  }

  if (status === 'error') {
    return <ErrorState message={errorMessage} onRetry={() => setStatus('idle')} />;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200">
            HTML Source Code Editor
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Type custom HTML/CSS or upload an existing .html file
          </p>
        </div>

        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-300 transition">
          <Upload className="w-3.5 h-3.5" />
          <span>Upload .HTML File</span>
          <input type="file" accept=".html,.htm" className="hidden" onChange={handleFileUpload} />
        </label>
      </div>

      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-inner">
        <textarea
          value={htmlContent}
          onChange={(e) => setHtmlContent(e.target.value)}
          rows={14}
          className="w-full bg-slate-50 dark:bg-slate-950 p-4 rounded-xl text-xs sm:text-sm font-mono leading-relaxed focus:outline-none dark:text-slate-200 border border-slate-200 dark:border-slate-800 resize-y"
          placeholder="<html><body>...</body></html>"
        />
      </div>

      <div className="pt-2">
        <button
          onClick={handleConvert}
          className="w-full py-3.5 px-6 rounded-xl bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
        >
          <Sparkles className="w-4 h-4" />
          <span>Convert HTML to PDF</span>
        </button>
      </div>
    </div>
  );
};
