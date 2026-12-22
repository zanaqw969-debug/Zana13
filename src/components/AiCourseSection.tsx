import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Layers, Terminal, Workflow } from 'lucide-react';
import { IMAGE_PATHS, TELEGRAM_URL, type TranslationPack } from '../data/translations';
import type { ImageOverridesMap, ImageSlotKey } from '../lib/adminImages';
import { SafeImage } from './SafeImage';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';
import { AdminEditOverlayButton } from './AdminImageManager';

interface AiCourseSectionProps {
  t: TranslationPack;
  imageOverrides?: ImageOverridesMap;
  isAdmin?: boolean;
  editLabel?: string;
  onEditImage?: (slot: ImageSlotKey) => void;
  onNotifyCopy?: () => void;
}

const HIGHLIGHT_ICONS = [Terminal, Workflow, Layers];

export function AiCourseSection({
  t,
  imageOverrides,
  isAdmin = false,
  editLabel = 'Change Image',
  onEditImage,
  onNotifyCopy,
}: AiCourseSectionProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bannerSrc = imageOverrides?.aiCourse || IMAGE_PATHS.aiCourse;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      onNotifyCopy?.();
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section id="ai-course" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <SpotlightCard className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#2B1055] via-[#3F2A8C] to-[#1A103D] dark:from-[#1B0C38] dark:via-[#2D1458] dark:to-[#0E0C22] border border-[#9D4EDD]/40 shadow-2xl shadow-[#7B2CBF]/20 text-white">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(0,245,212,0.14),transparent_55%)] pointer-events-none"
            />

            <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 p-7 sm:p-10 lg:p-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-semibold text-[#00F5D4] mb-3">
                  {t.aiCourse.kicker}
                </p>
                <h2
                  className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-3"
                  style={{ textWrap: 'balance' }}
                >
                  {t.aiCourse.title}
                </h2>
                <p className="text-base sm:text-lg font-medium text-white/90 mb-4">
                  {t.aiCourse.subtitle}
                </p>
                <p className="text-sm sm:text-base text-[#D4CEE8] leading-relaxed mb-8 max-w-2xl">
                  {t.aiCourse.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                  {t.aiCourse.highlights.map((hl, idx) => {
                    const Icon = HIGHLIGHT_ICONS[idx % HIGHLIGHT_ICONS.length];
                    return (
                      <div
                        key={hl.title}
                        className="rounded-2xl p-4 bg-white/[0.06] border border-white/12 backdrop-blur-sm"
                      >
                        <Icon className="w-5 h-5 text-[#00F5D4] mb-2.5" />
                        <h3 className="text-sm font-bold text-white mb-1">{hl.title}</h3>
                        <p className="text-xs text-[#D4CEE8] leading-relaxed">{hl.detail}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold bg-[#00F5D4] text-[#0A0814] hover:bg-[#3DF8DF] transition-colors shadow-lg shadow-[#00F5D4]/20 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  >
                    <span>{t.aiCourse.cta.replace(/ ↗$/, '')}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5 flex flex-col gap-5 justify-between">
                <div
                  className={`relative rounded-2xl overflow-hidden border border-white/15 aspect-[4/3] lg:aspect-[16/10] bg-[#0A0814] ${
                    isAdmin ? 'admin-editable-frame' : ''
                  }`}
                >
                  <SafeImage
                    src={bannerSrc}
                    alt={t.aiCourse.title}
                    fallbackTitle={t.aiCourse.title}
                    className="w-full h-full object-cover"
                  />
                  {isAdmin && onEditImage && (
                    <AdminEditOverlayButton
                      label={editLabel}
                      onClick={() => onEditImage('aiCourse')}
                    />
                  )}
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold text-[#D4CEE8]">{t.aiCourse.promptsTitle}</p>
                  {t.aiCourse.prompts.map((item) => {
                    const isCopied = copiedId === item.id;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl p-3.5 bg-black/25 border border-white/12 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#00F5D4]">{item.label}</span>
                          <button
                            type="button"
                            onClick={() => void handleCopy(item.id, item.prompt)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {isCopied ? <Check className="w-3.5 h-3.5 text-[#00F5D4]" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{isCopied ? t.aiCourse.copied : t.aiCourse.copyPrompt}</span>
                          </button>
                        </div>
                        <p dir="ltr" className="text-xs font-mono text-white/80 leading-relaxed line-clamp-2 text-start">
                          {item.prompt}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </SpotlightCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
