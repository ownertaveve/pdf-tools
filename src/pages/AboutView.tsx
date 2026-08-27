import React from 'react';
import { Layers, ShieldCheck, Cpu, Code2, Zap } from 'lucide-react';
import { Card } from '../components/common/UIComponents';

export const AboutView: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-10 py-4">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-500 mx-auto flex items-center justify-center shadow-subtle-sm">
          <Layers className="w-7 h-7" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Tentang Taveve PDF
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-dark-muted max-w-xl mx-auto leading-relaxed">
          Platform utilitas dokumen web privat, cepat, dan berbasis pemrosesan lokal (*local-first*) tanpa server backend.
        </p>
      </div>

      {/* Vision & Concept */}
      <Card className="p-6 sm:p-8 space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <span>Visi & Filosofi Privasi</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-dark-muted leading-relaxed">
          Taveve PDF dibuat untuk memecahkan masalah privasi utama pada pengolahan dokumen online. Sebagian besar layanan konverter PDF di internet mengharuskan pengguna mengunggah file rahasia ke server mereka. Taveve PDF dirancang dengan filosofi **Local-First**, di mana seluruh operasi pembacaan, pembuatan, pemotongan, kompresi, dan OCR berjalan **100% di dalam memori browser Anda sendiri**.
        </p>
      </Card>

      {/* Engine Architecture & Technical Credits */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Cpu className="w-5 h-5 text-brand-500" />
          <span>Teknologi Engine Teknis (Credits)</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-5 space-y-2">
            <div className="font-bold text-sm text-brand-500 font-mono">pdf-lib</div>
            <p className="text-xs text-slate-600 dark:text-dark-muted leading-relaxed">
              Engine biner lokal untuk memanipulasi dokumen PDF (menggabungkan file, memisahkan halaman, rotasi, watermark, tanda tangan digital, dan proteksi enkripsi).
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="font-bold text-sm text-brand-500 font-mono">PDF.js (by Mozilla)</div>
            <p className="text-xs text-slate-600 dark:text-dark-muted leading-relaxed">
              Engine render standar industri untuk membuka, mengurai, dan menampilkan pratinjau halaman PDF secara presisi langsung di atas kanvas HTML5.
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="font-bold text-sm text-brand-500 font-mono">WebAssembly (WASM) & Tesseract.js</div>
            <p className="text-xs text-slate-600 dark:text-dark-muted leading-relaxed">
              Teknologi komputasi berkecepatan tinggi yang menjalankan pemrosesan karakter OCR (pengenal teks) langsung memanfaatkan prosesor perangkat lokal Anda.
            </p>
          </Card>

          <Card className="p-5 space-y-2">
            <div className="font-bold text-sm text-brand-500 font-mono">jsPDF & Canvas API</div>
            <p className="text-xs text-slate-600 dark:text-dark-muted leading-relaxed">
              Engine penyusun dokumen vektor untuk mengonversi gambar (JPG, PNG, WebP) dan elemen HTML menjadi file PDF berkualitas tinggi.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};
