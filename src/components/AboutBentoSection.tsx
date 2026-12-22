import { Building2, Cpu, HardHat, Zap } from 'lucide-react';
import type { BentoItem, TranslationPack } from '../data/translations';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

interface AboutBentoSectionProps {
  t: TranslationPack;
}

const BENTO_ICONS: Record<BentoItem['id'], typeof Building2> = {
  structural: Building2,
  site: HardHat,
  ai: Cpu,
  electrical: Zap,
};

export function AboutBentoSection({ t }: AboutBentoSectionProps) {
  return (
    <section id="about" className="py-16 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-12 sm:mb-16">
          <ScrollReveal className="lg:col-span-7 h-full">
            <SpotlightCard className="glass-surface light-elevated rounded-3xl p-7 sm:p-10 flex flex-col justify-center h-full">
              <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-3">
                {t.about.kicker}
              </p>
              <h2
                className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#12121A] dark:text-white leading-tight mb-5"
                style={{ textWrap: 'balance' }}
              >
                {t.about.title}
              </h2>
              <p className="text-base leading-relaxed text-[#4B5563] dark:text-[#A8A2C5]">
                {t.about.story}
              </p>
            </SpotlightCard>
          </ScrollReveal>

          <ScrollReveal delayMs={80} className="lg:col-span-5 h-full">
            <SpotlightCard className="rounded-3xl p-7 sm:p-10 bg-gradient-to-br from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF]/40 dark:to-[#0E0C22] border border-[#7B2CBF]/30 dark:border-[#9D4EDD]/35 text-white flex flex-col justify-between light-elevated h-full">
              <div>
                <p className="text-xs font-semibold text-white/80 dark:text-[#00F5D4] mb-3">
                  {t.about.missionTitle}
                </p>
                <p className="text-lg sm:text-xl font-semibold leading-relaxed">
                  {t.about.missionText}
                </p>
              </div>
              <div className="mt-8 pt-5 border-t border-white/15 flex items-center justify-between text-xs font-mono-tabular text-white/80">
                <span>University of Duhok (UoD)</span>
                <span>@eng.zana_</span>
              </div>
            </SpotlightCard>
          </ScrollReveal>
        </div>

        <div id="services" className="scroll-mt-24">
          <ScrollReveal>
            <div className="flex items-end justify-between gap-4 mb-8">
              <h3 className="text-xl sm:text-2xl font-bold text-[#12121A] dark:text-white">
                {t.about.bentoTitle}
              </h3>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {t.about.bento.map((item, idx) => {
              const Icon = BENTO_ICONS[item.id];
              return (
                <ScrollReveal key={item.id} delayMs={idx * 65} className="h-full">
                  <SpotlightCard className="glass-surface light-elevated hover-glow rounded-2xl p-6 sm:p-8 transition-all duration-200 flex flex-col h-full">
                    <div className="flex items-center justify-between gap-4 mb-5">
                      <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[#6A1B9A]/10 dark:bg-[#9D4EDD]/18 text-[#6A1B9A] dark:text-[#00F5D4] border border-[#6A1B9A]/15 dark:border-[#9D4EDD]/25">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono-tabular text-xs text-[#4B5563] dark:text-[#A8A2C5]">
                        0{idx + 1}
                      </span>
                    </div>

                    <h4 className="text-lg sm:text-xl font-bold text-[#12121A] dark:text-white mb-2.5">
                      {item.title}
                    </h4>

                    <p className="text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#A8A2C5] mb-6 flex-1">
                      {item.description}
                    </p>

                    <div className="pt-4 border-t border-black/6 dark:border-white/8 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#4B5563] dark:text-[#A8A2C5]">
                      {item.highlights.map((hl, hlIdx) => (
                        <span key={hl} className="inline-flex items-center gap-2.5 whitespace-nowrap">
                          <span className="font-medium text-[#12121A]/85 dark:text-white/85">{hl}</span>
                          {hlIdx < item.highlights.length - 1 && (
                            <span aria-hidden="true" className="opacity-40">
                              ·
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  </SpotlightCard>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
