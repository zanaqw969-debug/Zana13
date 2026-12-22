import { Cpu, GraduationCap, Hammer, Landmark, Send, Zap } from 'lucide-react';

interface MarqueeBarProps {
  items: string[];
}

const ICONS = [GraduationCap, Landmark, Hammer, Zap, Cpu, Send];

export function MarqueeBar({ items }: MarqueeBarProps) {
  const repeated = [...items, ...items];

  return (
    <div
      dir="ltr"
      className="marquee-container w-full overflow-hidden border-y border-black/8 dark:border-white/10 bg-white/70 dark:bg-white/[0.02] py-4 select-none"
      aria-label="Affiliations and focus areas"
    >
      <div className="marquee-track flex items-center gap-10 px-6">
        {repeated.map((label, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          return (
            <div
              key={`${label}-${idx}`}
              className="flex items-center gap-2.5 text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] whitespace-nowrap shrink-0"
            >
              <Icon className="w-4 h-4 text-[#6A1B9A] dark:text-[#00F5D4] shrink-0" />
              <span>{label}</span>
              <span className="ms-6 text-black/20 dark:text-white/20" aria-hidden="true">
                ·
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
