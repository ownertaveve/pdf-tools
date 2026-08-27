import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  Flame,
  Lock,
  Cpu,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORIES,
  TOOL_REGISTRY,
  ToolCategory,
  getPopularTools,
} from '../app/config/tools';
import { ToolIcon } from '../components/common/ToolIcon';
import { Badge, Card } from '../components/common/UIComponents';

export const HomeView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>('all');

  const popularTools = getPopularTools();

  const filteredTools = TOOL_REGISTRY.filter((tool) => {
    return selectedCategory === 'all' || tool.category === selectedCategory;
  });

  return (
    <div className="space-y-16 py-2">
      {/* Compact SaaS Hero Section */}
      <section className="text-center pt-4 pb-2 max-w-4xl mx-auto space-y-5">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-900/50 text-brand-600 dark:text-brand-400 text-xs font-semibold shadow-subtle-sm">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>100% On-Device • Zero Server Document Upload</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
          Everything You Need for{' '}
          <span className="bg-gradient-to-r from-brand-500 via-amber-500 to-brand-600 bg-clip-text text-transparent">
            PDFs
          </span>
        </h1>

        <p className="text-sm sm:text-base text-slate-600 dark:text-dark-muted max-w-3xl mx-auto leading-relaxed md:whitespace-nowrap">
          Proses dokumen PDF langsung di memori browser Anda. Cepat, privat, dan 100% aman di perangkat Anda.
        </p>
      </section>

      {/* Popular Tools Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-brand-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
            Popular Flagship Tools
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {popularTools.map((tool) => (
            <Link key={tool.id} to={tool.route} className="flex">
              <Card hoverable className="p-5 w-full flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3.5">
                    <div className="w-12 h-12 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white transition-all duration-200">
                      <ToolIcon name={tool.iconName} className="w-6 h-6" />
                    </div>

                    <Badge variant="brand" size="sm">
                      Popular
                    </Badge>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-dark-muted mt-1.5 leading-relaxed line-clamp-2">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-xs font-bold text-brand-500">
                  <span>Buka Alat</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Category Discovery Matrix */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 dark:border-dark-border pb-4">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            All Tools Matrix
          </h2>

          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 max-w-full">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                selectedCategory === 'all'
                  ? 'bg-brand-500 text-white shadow-subtle-sm'
                  : 'bg-white dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-elevated'
              }`}
            >
              All Categories
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors ${
                  selectedCategory === cat.id
                    ? 'bg-brand-500 text-white shadow-subtle-sm'
                    : 'bg-white dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-elevated'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Filtered Tools Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 items-stretch">
          {filteredTools.map((tool) => (
            <Link key={tool.id} to={tool.route} className="flex">
              <Card hoverable className="p-5 w-full flex flex-col justify-between group">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-500 group-hover:text-white transition-all duration-200">
                      <ToolIcon name={tool.iconName} className="w-5 h-5" />
                    </div>

                    {tool.status !== 'stable' && (
                      <Badge variant={tool.status as any} size="sm">
                        {tool.status}
                      </Badge>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 group-hover:text-brand-500 dark:group-hover:text-brand-400 transition-colors">
                    {tool.name}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 leading-relaxed line-clamp-2">
                    {tool.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-dark-border/60 flex items-center justify-between text-[11px] font-bold text-slate-400 dark:text-dark-muted group-hover:text-brand-500 transition-colors">
                  <span>Gunakan Alat</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Privacy & Engine Value Proposition Section */}
      <section className="pt-8 border-t border-slate-200/80 dark:border-dark-border space-y-6">
        <div className="text-center max-w-4xl mx-auto space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-500 bg-brand-50 dark:bg-brand-950/50 px-3 py-1 rounded-full border border-brand-200 dark:border-brand-900/40">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Mengapa Memilih Taveve PDF?</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight md:whitespace-nowrap">
            Keunggulan Privasi & Teknologi Pemrosesan Lokal
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-dark-muted md:whitespace-nowrap">
            Platform pengolahan dokumen modern yang memprioritaskan keamanan data Anda tanpa server backend.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 dark:bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              Zero Server Storage
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-muted leading-relaxed">
              Seluruh file dokumen Anda diproses secara lokal di perangkat dan tidak pernah dikirim ke server web.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 dark:bg-brand-500/20 text-brand-500 flex items-center justify-center shrink-0">
              <Cpu className="w-5 h-5" />
            </div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              WebAssembly Engine
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-muted leading-relaxed">
              Ditenagai PDF.js, pdf-lib, dan Tesseract WASM untuk pemrosesan super cepat tanpa antrean server.
            </p>
          </Card>

          <Card className="p-6 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-500/20 text-amber-500 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
              No Signups or Ads
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-muted leading-relaxed">
              Tanpa biaya langganan, pendaftaran akun, atau watermark paksaan. Bebas digunakan sepuasnya.
            </p>
          </Card>
        </div>
      </section>
    </div>
  );
};
