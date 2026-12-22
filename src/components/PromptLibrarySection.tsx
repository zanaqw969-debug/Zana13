import { useState } from 'react';
import { Check, Copy, Sparkles } from 'lucide-react';
import type { ExtraTranslations, PromptCategory } from '../data/extraTranslations';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

interface PromptLibrarySectionProps {
  extra: ExtraTranslations['promptLibrary'];
  onNotifyCopy: () => void;
}

const CATEGORY_ORDER: PromptCategory[] = ['all', 'structural', 'site', 'software', 'study'];

export function PromptLibrarySection({ extra, onNotifyCopy }: PromptLibrarySectionProps) {
  const [filter, setFilter] = useState<PromptCategory>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visiblePrompts =
    filter === 'all' ? extra.items : extra.items.filter((item) => item.category === filter);

  const handleCopy = async (id: string, promptText: string) => {
    try {
      await navigator.clipboard.writeText(promptText);
      setCopiedId(id);
      onNotifyCopy();
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="prompts" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-3 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{extra.kicker}</span>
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

            {/* Category filter tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORY_ORDER.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border whitespace-nowrap ${
                    filter === cat
                      ? 'bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white border-transparent shadow-md shadow-[#7B2CBF]/25'
                      : 'glass-surface text-[#4B5563] dark:text-[#A8A2C5] hover:border-[#9D4EDD]/40 hover:text-[#12121A] dark:hover:text-white'
                  }`}
                >
                  {extra.filters[cat]}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visiblePrompts.map((item, idx) => {
            const isCopied = copiedId === item.id;
            return (
              <ScrollReveal key={item.id} delayMs={idx * 65} className="h-full">
                <SpotlightCard className="glass-surface light-elevated hover-glow rounded-2xl p-6 flex flex-col h-full transition-all duration-200">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#6A1B9A]/10 dark:bg-[#00F5D4]/12 text-[#6A1B9A] dark:text-[#00F5D4] border border-[#6A1B9A]/20 dark:border-[#00F5D4]/25 whitespace-nowrap">
                      {item.categoryLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopy(item.id, item.prompt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isCopied ? extra.copiedBtn : extra.copyBtn}</span>
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-[#12121A] dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4B5563] dark:text-[#A8A2C5] mb-4 leading-relaxed">
                    {item.preview}
                  </p>
                  <div className="mt-auto rounded-xl p-3.5 bg-black/[0.035] dark:bg-black/30 border border-black/8 dark:border-white/10">
                    <p
                      dir="ltr"
                      className="text-xs font-mono text-[#12121A]/80 dark:text-[#D4CEE8] leading-relaxed line-clamp-3 text-start"
                    >
                      {item.prompt}
                    </p>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
