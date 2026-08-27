import React from 'react';
import { ShieldCheck, Lock, HardDrive, Cpu } from 'lucide-react';

export const PrivacyView: React.FC = () => {
  return (
    <div className="max-w-3xl mx-auto space-y-8 py-4">
      <div className="text-center space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-500 mx-auto flex items-center justify-center">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
          Kebijakan Privasi & Arsitektur
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bagaimana Taveve PDF melindungi file rahasia Anda dengan rekayasa lokal (client-side) secara ketat.
        </p>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border shadow-subtle-sm space-y-6 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <section className="space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <HardDrive className="w-4 h-4 text-brand-500" />
            <span>1. Tanpa Transmisi Dokumen</span>
          </h3>
          <p>
            Berbeda dengan konverter cloud tradisional, Taveve PDF tidak mengunggah file, foto, kata sandi, tanda tangan, atau metadata Anda ke server jarak jauh mana pun. Seluruh pembuatan PDF, rasterisasi, pengorganisasian halaman, kompresi, dan OCR berjalan secara lokal di dalam browser Anda menggunakan JavaScript, WebAssembly, dan Web Workers.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-brand-500" />
            <span>2. Audit Network DevTools Bersih</span>
          </h3>
          <p>
            Anda dapat memverifikasi jaminan privasi kami kapan saja dengan membuka panel Network pada Alat Pengembang (F12/DevTools) browser Anda. Selama konversi dokumen, Anda akan mengamati 0 byte payload dokumen yang dikirimkan melalui HTTP.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-brand-500" />
            <span>3. Manajemen Memori Ephemeral</span>
          </h3>
          <p>
            Dokumen yang diunggah dan dirender hanya berada di RAM ephemeral browser. Segera setelah Anda berpindah halaman atau mengklik "Mulai Lagi", semua URL objek dan buffer yang dialokasikan akan segera dicabut dan dibersihkan dari memori.
          </p>
        </section>
      </div>
    </div>
  );
};
