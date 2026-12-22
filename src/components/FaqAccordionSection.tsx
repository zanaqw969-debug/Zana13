import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { ExtraTranslations } from '../data/extraTranslations';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

interface FaqAccordionSectionProps {
  extra: ExtraTranslations['faq'];
}

export function FaqAccordionSection({ extra }: FaqAccordionSectionProps) {
  const [openId, setOpenId] = useState<string | null>(extra.items[0]?.id ?? null);

  return (
    <section id="faq" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="text-center mb-10 sm:mb-12">
            <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-3">
              {extra.kicker}
            </p>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#12121A] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              {extra.title}
            </h2>
            <p className="text-base text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed">
              {extra.subtitle}
            </p>
          </div>
        </ScrollReveal>

        <div className="space-y-3.5">
          {extra.items.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <ScrollReveal key={item.id} delayMs={idx * 55}>
                <SpotlightCard className="glass-surface light-elevated rounded-2xl transition-all duration-200 hover-glow">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] rounded-2xl"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#12121A] dark:text-white leading-snug">
                      {item.question}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 bg-[#6A1B9A]/10 dark:bg-[#9D4EDD]/18 text-[#6A1B9A] dark:text-[#00F5D4] transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-5 pt-4 text-sm sm:text-base leading-relaxed text-[#4B5563] dark:text-[#C5C0DE] border-t border-black/6 dark:border-white/8 mt-0.5">
                      {item.answer}
                    </div>
                  )}
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
