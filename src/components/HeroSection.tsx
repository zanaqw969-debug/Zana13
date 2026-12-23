import { ArrowLeft, ArrowRight, Code2, PlayCircle, Zap } from 'lucide-react';
import type { Lang } from '../utils/i18nHelpers';
import { IMAGE_PATHS, TELEGRAM_URL, type TranslationPack } from '../data/translations';
import type { ImageOverridesMap, ImageSlotKey } from '../lib/adminImages';
import { SafeImage } from './SafeImage';
import { AnimatedCounter, ScrollReveal, SpotlightCard } from './MotionPrimitives';
import { AdminEditOverlayButton } from './AdminImageManager';

interface HeroSectionProps {
  lang: Lang;
  t: TranslationPack;
  imageOverrides?: ImageOverridesMap;
  isAdmin?: boolean;
  editLabel?: string;
  onEditImage?: (slot: ImageSlotKey) => void;
}

export function HeroSection({
  lang,
  t,
  imageOverrides,
  isAdmin = false,
  editLabel = 'Change Image',
  onEditImage,
}: HeroSectionProps) {
  const isRtl = lang !== 'en';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;
  const portraitSrc = imageOverrides?.portrait || IMAGE_PATHS.portrait;

  return (
    <section id="home" className="relative pt-7 pb-10 sm:pt-10 sm:pb-12 lg:pt-10 lg:pb-14 overflow-hidden">
      {/* Subtle Aurora Blobs & Floating CAD Blueprint Geometry */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-24 -start-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[#7B2CBF]/14 dark:bg-[#7B2CBF]/24 blur-[90px]" />
        <div className="absolute top-12 -end-20 w-64 h-64 sm:w-96 sm:h-96 rounded-full bg-[#00F5D4]/10 dark:bg-[#00F5D4]/16 blur-[100px]" />

        <svg
          className="cad-float absolute top-14 end-[12%] w-24 h-24 text-[#6A1B9A]/[0.09] dark:text-[#00F5D4]/[0.09]"
          viewBox="0 0 100 100"
          fill="none"
        >
          <rect x="12" y="12" width="76" height="76" stroke="currentColor" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="50" cy="50" r="26" stroke="currentColor" strokeWidth="1" />
          <line x1="50" y1="6" x2="50" y2="94" stroke="currentColor" strokeWidth="0.8" />
          <line x1="6" y1="50" x2="94" y2="50" stroke="currentColor" strokeWidth="0.8" />
        </svg>

        <svg
          className="cad-float-alt absolute bottom-20 start-[6%] w-20 h-20 text-[#3F51B5]/[0.08] dark:text-[#9D4EDD]/[0.11]"
          viewBox="0 0 100 100"
          fill="none"
        >
          <polygon points="50,10 90,82 10,82" stroke="currentColor" strokeWidth="1.2" />
          <line x1="10" y1="82" x2="90" y2="82" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="50" cy="58" r="10" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <div className="inline-flex items-center gap-2.5 w-fit px-3.5 py-1.5 rounded-full text-xs font-medium bg-[#6A1B9A]/10 dark:bg-[#9D4EDD]/15 text-[#6A1B9A] dark:text-[#00F5D4] border border-[#6A1B9A]/20 dark:border-[#00F5D4]/25 mb-5">
              <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#6A1B9A] dark:bg-[#00F5D4] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#6A1B9A] dark:bg-[#00F5D4]" />
              </span>
              <span>{t.hero.badge}</span>
            </div>

            <h1
              className="font-bold tracking-tight text-[#12121A] dark:text-white leading-[1.18] mb-5"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.3rem)',
                textWrap: 'balance',
              }}
            >
              {t.hero.headline}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#4B5563] dark:text-[#A8A2C5] max-w-2xl mb-7">
              {t.hero.subheading}
            </p>

            <div className="flex flex-wrap items-center gap-3.5">
              <a
                href={TELEGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] shadow-lg shadow-[#7B2CBF]/25 hover:opacity-95 hover:-translate-y-0.5 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]"
              >
                <span>{t.hero.ctaTelegram.replace(/ →$/, '')}</span>
                <ArrowIcon className="w-4 h-4 shrink-0" />
              </a>
              <a
                href="#videos"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold glass-surface text-[#12121A] dark:text-white hover-glow transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9D4EDD]"
              >
                <PlayCircle className="w-4 h-4 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0" />
                <span>{t.hero.ctaVideos}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[380px] sm:max-w-[400px] lg:max-w-none h-[390px] sm:h-[430px] lg:h-[455px]">
              <div
                aria-hidden="true"
                className="hidden dark:block absolute -inset-2 rounded-[28px] bg-gradient-to-br from-[#7B2CBF]/35 via-transparent to-[#00F5D4]/25 blur-xl opacity-75"
              />

              <div
                className={`relative h-full w-full rounded-3xl overflow-hidden glass-surface light-elevated p-2 ${
                  isAdmin ? 'admin-editable-frame' : ''
                }`}
              >
                <div className="relative h-full w-full rounded-[18px] overflow-hidden bg-[#141126]">
                  <SafeImage
                    src={portraitSrc}
                    alt={t.hero.portraitAlt}
                    fallbackTitle="Eng. Zana"
                    className="w-full h-full object-cover object-[50%_35%]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0A0814]/80 via-[#0A0814]/30 to-transparent"
                  />
                  {isAdmin && onEditImage && (
                    <AdminEditOverlayButton
                      label={editLabel}
                      onClick={() => onEditImage('portrait')}
                    />
                  )}
                </div>
              </div>

              <div
                dir="ltr"
                className="absolute top-5 -start-2 sm:-start-5 glass-surface light-elevated rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-[#12121A] dark:text-white bg-white/92 dark:bg-[#0E0C22]/88 border border-black/10 dark:border-[#9D4EDD]/40"
              >
                <Code2 className="w-3.5 h-3.5 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0" />
                <span className="whitespace-nowrap">{t.hero.topFloatBadge.replace('</> ', '')}</span>
              </div>

              <div
                dir="ltr"
                className="absolute bottom-6 -end-2 sm:-end-5 glass-surface light-elevated rounded-xl px-3.5 py-2 flex items-center gap-2 text-xs font-semibold text-[#12121A] dark:text-white bg-white/92 dark:bg-[#0E0C22]/88 border border-black/10 dark:border-[#00F5D4]/35"
              >
                <Zap className="w-3.5 h-3.5 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0" />
                <span className="whitespace-nowrap">{t.hero.bottomFloatBadge.replace('⚡ ', '')}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          {t.stats.map((stat, idx) => (
            <ScrollReveal key={stat.label} delayMs={idx * 60}>
              <SpotlightCard className="glass-surface light-elevated rounded-2xl p-5 sm:p-6 transition-all duration-200 hover-glow h-full">
                <div
                  dir="ltr"
                  className="inline-block font-mono-tabular text-2xl sm:text-3xl font-bold text-[#6A1B9A] dark:text-[#00F5D4] tracking-tight mb-1.5"
                >
                  <AnimatedCounter value={stat.value} />
                </div>
                <div className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A8A2C5] leading-snug">
                  {stat.label}
                </div>
              </SpotlightCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
