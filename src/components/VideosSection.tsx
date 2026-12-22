import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, Eye, Play, X } from 'lucide-react';
import type { TranslationPack, VideoItem } from '../data/translations';
import type { ImageOverridesMap, ImageSlotKey } from '../lib/adminImages';
import { SafeImage } from './SafeImage';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';
import { AdminEditOverlayButton } from './AdminImageManager';

interface VideosSectionProps {
  t: TranslationPack;
  imageOverrides?: ImageOverridesMap;
  isAdmin?: boolean;
  editLabel?: string;
  onEditImage?: (slot: ImageSlotKey) => void;
}

const VIDEO_ID_TO_SLOT: Record<string, ImageSlotKey> = {
  blockwork: 'blockwork',
  'retaining-wall': 'retainingWall',
  'rebound-hammer': 'reboundHammer',
  'ai-course': 'aiCourse',
};

export function VideosSection({
  t,
  imageOverrides,
  isAdmin = false,
  editLabel = 'Change Image',
  onEditImage,
}: VideosSectionProps) {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);

  const resolveImageSrc = (video: VideoItem): string => {
    const slot = VIDEO_ID_TO_SLOT[video.id];
    if (slot && imageOverrides?.[slot]) {
      return imageOverrides[slot] as string;
    }
    return video.image;
  };

  useEffect(() => {
    if (!activeVideo) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveVideo(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeVideo]);

  return (
    <section id="videos" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl mb-10 sm:mb-12">
            <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-3">
              {t.videos.kicker}
            </p>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#12121A] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              {t.videos.title}
            </h2>
            <p className="text-base text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed">
              {t.videos.subtitle}
            </p>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {t.videos.items.map((video, idx) => {
            const slot = VIDEO_ID_TO_SLOT[video.id];
            const imgSrc = resolveImageSrc(video);

            return (
              <ScrollReveal key={video.id} delayMs={idx * 65} className="h-full">
                <SpotlightCard
                  className={`relative group glass-surface light-elevated hover-glow rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-200 ${
                    isAdmin && slot ? 'admin-editable-frame' : ''
                  }`}
                >
                  {isAdmin && slot && onEditImage && (
                    <AdminEditOverlayButton
                      label={editLabel}
                      onClick={() => onEditImage(slot)}
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveVideo(video)}
                    className="text-start flex flex-col h-full w-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] rounded-2xl"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#141126]">
                      <SafeImage
                        src={imgSrc}
                        alt={video.title}
                        fallbackTitle={video.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md border border-white/40 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[#7B2CBF]/85 transition-all duration-200">
                          <Play className="w-5 h-5 fill-current ms-0.5" />
                        </span>
                      </div>
                      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-xs text-white/95 font-medium">
                        <span className="truncate">{video.category}</span>
                        <span className="inline-flex items-center gap-1 font-mono-tabular whitespace-nowrap shrink-0">
                          <Eye className="w-3.5 h-3.5 text-[#00F5D4]" />
                          {video.views}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-1">
                      <h3 className="text-base font-bold text-[#12121A] dark:text-white leading-snug mb-1.5 group-hover:text-[#6A1B9A] dark:group-hover:text-[#00F5D4] transition-colors">
                        {video.title}
                      </h3>
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-4 line-clamp-2 flex-1">
                        {video.subtitle}
                      </p>
                      <span className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4]">
                        {t.videos.watchLabel}
                      </span>
                    </div>
                  </button>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>

      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="video-modal-title"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="chat-spring-in relative w-full max-w-2xl rounded-3xl overflow-hidden bg-white dark:bg-[#0E0C22] border border-black/10 dark:border-white/15 shadow-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[#141126]">
              <SafeImage
                src={resolveImageSrc(activeVideo)}
                alt={activeVideo.title}
                fallbackTitle={activeVideo.title}
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30"
              />
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label={t.videos.closeModal}
                className="absolute top-4 end-4 w-10 h-10 rounded-full bg-black/55 hover:bg-black/80 text-white border border-white/25 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="absolute bottom-4 inset-x-6 flex items-center justify-between gap-3 text-xs text-white/95">
                <span>
                  {activeVideo.category} · {activeVideo.views}
                </span>
                <span className="font-mono-tabular">@eng.zana_</span>
              </div>
            </div>

            <div className="p-6 sm:p-8">
              <h3 id="video-modal-title" className="text-xl sm:text-2xl font-bold text-[#12121A] dark:text-white mb-2">
                {activeVideo.title}
              </h3>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed mb-6">
                {activeVideo.summary}
              </p>

              <div className="mb-7">
                <h4 className="text-sm font-semibold text-[#12121A] dark:text-white mb-3">
                  {t.videos.keyTakeaways}
                </h4>
                <ul className="space-y-2.5">
                  {activeVideo.takeaways.map((tip) => (
                    <li key={tip} className="flex items-start gap-2.5 text-sm text-[#4B5563] dark:text-[#C5C0DE]">
                      <CheckCircle2 className="w-4 h-4 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-black/8 dark:border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveVideo(null)}
                  className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/6 transition-colors cursor-pointer"
                >
                  {t.videos.closeModal}
                </button>
                <a
                  href={activeVideo.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] hover:opacity-95 transition-opacity"
                >
                  <span>{t.videos.openInstagram}</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
