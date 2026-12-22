import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Cpu, Layers, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200/80 dark:border-dark-border bg-white/60 dark:bg-dark-bg/60 transition-colors mt-20">
      {/* Privacy Guarantee Banner */}
      <div className="border-b border-slate-200/60 dark:border-dark-border/60 bg-gradient-to-r from-brand-500/5 via-brand-500/10 to-transparent py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">100% On-Device (Di Perangkat)</h4>
                <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 leading-relaxed">
                  Seluruh pemrosesan dokumen dilakukan 100% di memori browser HP/Laptop Anda. File tidak pernah diunggah atau dikirim ke server internet mana pun.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center shrink-0">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Teknologi Engine Lokal</h4>
                <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 leading-relaxed">
                  Menggunakan WebAssembly, PDF.js, dan pdf-lib yang berjalan langsung di browser memanfaatkan kecepatan prosesor perangkat Anda.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">Tanpa Akun & Tanpa Antrean</h4>
                <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 leading-relaxed">
                  Tanpa perlu pendaftaran email, tanpa watermark paksaan, dan tanpa antrean server. Gratis digunakan sepuasnya secara pribadi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8">
          <div className="col-span-2 space-y-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white">
                <Layers className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-base text-slate-900 dark:text-white">Taveve PDF</span>
            </Link>
            <p className="text-xs text-slate-500 dark:text-dark-muted max-w-sm leading-relaxed">
              Taveve PDF adalah platform utilitas dokumen web berbasis privasi. Memproses file secara lokal menggunakan arsitektur browser modern tanpa mengunggah dokumen Anda ke cloud.
            </p>

            {/* Engine Technical Badges Above Bottom Credits */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-400 dark:text-dark-muted uppercase tracking-wider mb-2">
                Ditenagai Engine Lokal:
              </div>
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                  pdf-lib
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                  PDF.js
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border text-slate-700 dark:text-slate-300 font-semibold">
                  WebAssembly (WASM)
                </span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3">
              Organize & Edit
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/merge-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Merge PDF
                </Link>
              </li>
              <li>
                <Link to="/split-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Split PDF
                </Link>
              </li>
              <li>
                <Link to="/organize-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Organize PDF
                </Link>
              </li>
              <li>
                <Link to="/rotate-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Rotate PDF
                </Link>
              </li>
              <li>
                <Link to="/watermark-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Watermark PDF
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3">
              Convert & Optimize
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/image-to-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Image to PDF
                </Link>
              </li>
              <li>
                <Link to="/compress-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Compress PDF
                </Link>
              </li>
              <li>
                <Link to="/pdf-to-jpg" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  PDF to JPG
                </Link>
              </li>
              <li>
                <Link to="/ocr-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  OCR PDF
                </Link>
              </li>
              <li>
                <Link to="/sign-pdf" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Sign PDF
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h5 className="text-xs font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wider mb-3">
              Tentang & Legal
            </h5>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/privacy" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Kebijakan Privasi
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-slate-600 dark:text-dark-muted hover:text-brand-500 dark:hover:text-brand-400 transition-colors">
                  Tentang Taveve
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Clean Credit Bottom Bar */}
        <div className="mt-8 pt-6 border-t border-slate-200/80 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-dark-muted font-medium">
          <div>
            © {new Date().getFullYear()} Taveve PDF. All local-first processing.
          </div>
          <div className="flex items-center gap-1.5">
            <span>Developed with</span>
            <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" />
            <span>by</span>
            <a
              href="https://github.com/ownertaveve"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-900 dark:text-white font-bold hover:text-brand-500 dark:hover:text-brand-400 transition-colors underline underline-offset-4 decoration-brand-500/40 hover:decoration-brand-500"
            >
              ownertaveve
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
