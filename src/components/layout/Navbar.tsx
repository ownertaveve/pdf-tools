import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Sun,
  Moon,
  ShieldCheck,
  Search,
  Menu,
  X,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useTheme } from '../../app/providers/ThemeProvider';
import { CATEGORIES, TOOL_REGISTRY } from '../../app/config/tools';
import { ToolIcon } from '../common/ToolIcon';

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const filteredTools = searchQuery.trim()
    ? TOOL_REGISTRY.filter(
        (tool) =>
          tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          tool.keywords.some((k) => k.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 6)
    : [];

  const handleToolSelect = (route: string) => {
    setSearchQuery('');
    setSearchFocused(false);
    setMobileMenuOpen(false);
    setDropdownOpen(false);
    navigate(route);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-dark-border bg-white/85 dark:bg-dark-bg/85 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 lg:gap-4 flex-nowrap">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap">
            <div className="w-9 h-9 rounded-xl bg-brand-500 text-white flex items-center justify-center shadow-brand-500/25 shadow-md group-hover:scale-105 transition-transform duration-200">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-slate-900 dark:text-white">
              Taveve <span className="text-brand-500">PDF</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 shrink-0 whitespace-nowrap">
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                onBlur={() => setTimeout(() => setDropdownOpen(false), 200)}
                className="flex items-center gap-1 px-3 py-2 text-xs lg:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-brand-500 dark:hover:text-brand-400 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-elevated transition-colors"
              >
                <span>All Tools</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {dropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-80 max-h-[70vh] overflow-y-auto rounded-2xl bg-white dark:bg-dark-elevated border border-slate-200 dark:border-dark-border shadow-subtle-xl py-2 z-50 animate-zoom-in">
                  {CATEGORIES.map((cat) => {
                    const catTools = TOOL_REGISTRY.filter((t) => t.category === cat.id);
                    return (
                      <div key={cat.id} className="px-3 py-2 border-b last:border-0 border-slate-100 dark:border-dark-border/60">
                        <div className="text-[10px] font-extrabold tracking-wider text-brand-500 uppercase px-2 mb-1.5 flex items-center justify-between">
                          <span>{cat.name}</span>
                          <span className="text-slate-400 font-normal">({catTools.length})</span>
                        </div>
                        <div className="grid grid-cols-1 gap-0.5">
                          {catTools.map((t) => (
                            <Link
                              key={t.id}
                              to={t.route}
                              onClick={() => setDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-brand-50/60 dark:hover:bg-brand-950/40 hover:text-brand-500 dark:hover:text-brand-400 transition-colors"
                            >
                              <ToolIcon name={t.iconName} className="w-4 h-4 text-brand-500 shrink-0" />
                              <span className="truncate">{t.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {[
              { label: 'Merge PDF', path: '/merge-pdf' },
              { label: 'Split PDF', path: '/split-pdf' },
              { label: 'Compress PDF', path: '/compress-pdf' },
              { label: 'Image to PDF', path: '/image-to-pdf' },
              { label: 'Sign PDF', path: '/sign-pdf' },
            ].map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`px-2.5 lg:px-3 py-2 text-xs lg:text-sm font-semibold rounded-xl transition-colors whitespace-nowrap ${
                  location.pathname === link.path
                    ? 'text-brand-500 dark:text-brand-400 bg-brand-50/80 dark:bg-brand-950/40'
                    : 'text-slate-600 dark:text-slate-300 hover:text-brand-500 dark:hover:text-brand-400 hover:bg-slate-100 dark:hover:bg-dark-elevated'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Quick Search & Controls */}
          <div className="flex items-center gap-2 lg:gap-3 shrink-0 whitespace-nowrap">
            {/* Quick Search Input */}
            <div className="relative hidden lg:block w-44 xl:w-60">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari alat..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
                  className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-100/80 dark:bg-dark-surface border border-slate-200/80 dark:border-dark-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-white placeholder-slate-400 transition-all"
                />
              </div>

              {searchFocused && filteredTools.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-dark-elevated border border-slate-200 dark:border-dark-border rounded-2xl shadow-subtle-xl py-2 z-50 animate-zoom-in">
                  {filteredTools.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => handleToolSelect(t.route)}
                      className="w-full text-left px-3.5 py-2 flex items-center gap-3 hover:bg-brand-50/60 dark:hover:bg-brand-950/40 group transition-colors"
                    >
                      <ToolIcon name={t.iconName} className="w-4 h-4 text-brand-500 shrink-0" />
                      <div className="overflow-hidden">
                        <div className="text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-brand-500 dark:group-hover:text-brand-400 truncate">
                          {t.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">{t.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Privacy Badge */}
            <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/50 px-2.5 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>100% On-Device</span>
            </div>

            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              aria-label="Toggle Dark/Light Mode"
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-elevated border border-slate-200/80 dark:border-dark-border transition-colors"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-slate-700" />
              )}
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Open Mobile Menu"
              className="md:hidden p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-dark-elevated border border-slate-200/80 dark:border-dark-border"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-dark-border bg-white dark:bg-dark-surface px-4 pt-4 pb-6 max-h-[85vh] overflow-y-auto space-y-4 animate-fade-in">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari alat PDF..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 dark:bg-dark-elevated border border-slate-200 dark:border-dark-border rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              to="/merge-pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-dark-elevated text-slate-800 dark:text-slate-200 text-center"
            >
              Merge PDF
            </Link>
            <Link
              to="/split-pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-dark-elevated text-slate-800 dark:text-slate-200 text-center"
            >
              Split PDF
            </Link>
            <Link
              to="/image-to-pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-brand-500 text-white text-center shadow-md shadow-brand-500/20"
            >
              Image to PDF
            </Link>
            <Link
              to="/compress-pdf"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2.5 rounded-xl text-xs font-bold bg-slate-100 dark:bg-dark-elevated text-slate-800 dark:text-slate-200 text-center"
            >
              Compress PDF
            </Link>
          </div>

          <div className="border-t border-slate-100 dark:border-dark-border pt-3">
            <div className="text-[10px] font-extrabold text-slate-400 dark:text-dark-muted uppercase tracking-wider mb-2">
              All PDF Tools
            </div>
            <div className="grid grid-cols-1 gap-1">
              {TOOL_REGISTRY.map((t) => (
                <Link
                  key={t.id}
                  to={t.route}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-brand-50/60 dark:hover:bg-brand-950/30"
                >
                  <ToolIcon name={t.iconName} className="w-4 h-4 text-brand-500 shrink-0" />
                  <span>{t.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
