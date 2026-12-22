import { useState } from 'react';
import { Menu, Moon, Sun, X, ArrowUpRight } from 'lucide-react';
import type { Lang } from '../utils/i18nHelpers';
import { TELEGRAM_URL, type TranslationPack } from '../data/translations';
import { EzLogoMark } from './BrandIcons';

interface NavbarProps {
  lang: Lang;
  onLangChange: (lang: Lang) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  t: TranslationPack;
}

const LANG_OPTIONS: Array<{ code: Lang; label: string }> = [
  { code: 'ku', label: 'KU' },
  { code: 'ar', label: 'AR' },
  { code: 'en', label: 'EN' },
];

export function Navbar({ lang, onLangChange, isDark, onToggleTheme, t }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '#home', label: t.nav.home },
    { href: '#about', label: t.nav.about },
    { href: '#services', label: t.nav.services },
    { href: '#videos', label: t.nav.videos },
    { href: '#ai-course', label: t.nav.aiCourse },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-black/8 dark:border-white/10 bg-[#F8F9FC]/85 dark:bg-[#0A0814]/82 backdrop-blur-xl transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <a
          href="#home"
          className="flex items-center gap-2.5 text-[#12121A] dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD] rounded-lg"
        >
          <EzLogoMark className="w-8 h-8" />
          <span className="font-bold tracking-tight text-base sm:text-lg" style={{ fontFamily: 'var(--font-latin)' }}>
            {t.brandName}
          </span>
        </a>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#6A1B9A] dark:hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 relative after:content-[''] after:absolute after:inset-x-0 after:bottom-0 after:h-[1.5px] after:bg-[#7B2CBF] dark:after:bg-[#00F5D4] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:origin-center"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Language Switcher */}
          <div
            className="flex items-center p-0.5 rounded-lg bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10"
            role="group"
            aria-label="Language"
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onLangChange(opt.code)}
                aria-pressed={lang === opt.code}
                className={`px-2 sm:px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD] ${
                  lang === opt.code
                    ? 'bg-[#6A1B9A] dark:bg-gradient-to-r dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white shadow-sm'
                    : 'text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#12121A] dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? t.nav.toggleThemeLight : t.nav.toggleThemeDark}
            className="w-9 h-9 rounded-lg flex items-center justify-center border border-black/10 dark:border-white/12 bg-white dark:bg-white/[0.04] text-[#12121A] dark:text-[#00F5D4] hover:border-[#6A1B9A]/40 dark:hover:border-[#00F5D4]/50 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD]"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Primary Telegram CTA (Desktop) */}
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] hover:opacity-95 shadow-md shadow-[#7B2CBF]/25 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]"
          >
            <span>{t.nav.joinTelegram}</span>
          </a>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? t.nav.closeMenu : t.nav.openMenu}
            aria-expanded={mobileOpen}
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center border border-black/10 dark:border-white/12 bg-white dark:bg-white/[0.04] text-[#12121A] dark:text-white cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-black/8 dark:border-white/10 bg-[#F8F9FC] dark:bg-[#0E0C22] px-4 py-4 space-y-2 shadow-xl">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#12121A] dark:text-[#E8E4F8] hover:bg-black/5 dark:hover:bg-white/6 transition-colors"
            >
              {item.label}
            </a>
          ))}
          <a
            href={TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMobileOpen(false)}
            className="mt-2 flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD]"
          >
            <span>{t.nav.joinTelegram}</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      )}
    </header>
  );
}
