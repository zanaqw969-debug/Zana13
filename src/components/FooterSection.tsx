import { Instagram, Lock, Send } from 'lucide-react';
import { INSTAGRAM_URL, TELEGRAM_URL, type TranslationPack } from '../data/translations';
import { EzLogoMark } from './BrandIcons';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

interface FooterSectionProps {
  t: TranslationPack;
  adminLockTooltip?: string;
  onOpenAdminLogin?: () => void;
}

export function FooterSection({ t, adminLockTooltip = 'Admin', onOpenAdminLogin }: FooterSectionProps) {
  return (
    <footer className="pt-12 pb-10 border-t border-black/8 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SpotlightCard className="glass-surface light-elevated rounded-3xl p-8 sm:p-12 text-center mb-12 relative overflow-hidden">
            <div
              aria-hidden="true"
              className="hidden dark:block absolute inset-0 bg-[radial-gradient(45rem_20rem_at_50%_0%,rgba(123,44,191,0.22),transparent_70%)] pointer-events-none"
            />
            <div className="relative max-w-2xl mx-auto">
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#12121A] dark:text-white mb-4"
                style={{ textWrap: 'balance' }}
              >
                {t.cta.title}
              </h2>
              <p className="text-base text-[#4B5563] dark:text-[#A8A2C5] mb-8 leading-relaxed">
                {t.cta.subtitle}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3.5">
                <a
                  href={TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] shadow-lg shadow-[#7B2CBF]/25 hover:opacity-95 transition-opacity whitespace-nowrap"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span dir="ltr">{t.cta.telegramBtn}</span>
                </a>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold glass-surface text-[#12121A] dark:text-white hover-glow transition-all whitespace-nowrap"
                >
                  <Instagram className="w-4 h-4 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0" />
                  <span dir="ltr">{t.cta.instagramBtn}</span>
                </a>
              </div>
            </div>
          </SpotlightCard>
        </ScrollReveal>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-[#4B5563] dark:text-[#A8A2C5]">
          <div className="flex items-center gap-2.5">
            <EzLogoMark className="w-6 h-6" />
            <span dir="ltr">{t.footer.copyright}</span>
          </div>
          <div className="flex items-center gap-3">
            <p>{t.footer.tagline}</p>
            {onOpenAdminLogin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                aria-label={adminLockTooltip}
                title={adminLockTooltip}
                className="w-7 h-7 rounded-full flex items-center justify-center opacity-35 hover:opacity-100 hover:bg-black/5 dark:hover:bg-white/10 text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#6A1B9A] dark:hover:text-[#00F5D4] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]"
              >
                <Lock className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
