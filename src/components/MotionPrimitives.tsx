import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowUp } from 'lucide-react';
import { formatCounterValue, parseStatValue } from '../utils/engineeringCalc';

/**
 * Glowing top scroll progress bar that fills smoothly as the user scrolls.
 */
export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 h-[3px] z-[70] pointer-events-none bg-transparent"
    >
      <div
        className="h-full bg-gradient-to-r from-[#7B2CBF] via-[#9D4EDD] to-[#00F5D4] shadow-[0_0_12px_rgba(0,245,212,0.55)] transition-[width] duration-75 ease-out"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

/**
 * Minimal circular Back-to-Top glass button placed on the opposite side of the chatbot FAB
 * so they never overlap on mobile or desktop.
 */
export function BackToTopButton({ isRtl, label }: { isRtl: boolean; label: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  const sideClass = isRtl ? 'right-4 sm:right-6' : 'left-4 sm:left-6';

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label={label}
      title={label}
      className={`fixed bottom-4 sm:bottom-6 ${sideClass} z-40 w-11 h-11 rounded-full glass-surface light-elevated hover-glow flex items-center justify-center text-[#6A1B9A] dark:text-[#00F5D4] border border-black/12 dark:border-[#9D4EDD]/40 transition-all hover:-translate-y-0.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4]`}
    >
      <ArrowUp className="w-4 h-4" />
    </button>
  );
}

/**
 * Wrapper that adds a smooth radial mouse-following spotlight glow in Dark and Light mode.
 */
export function SpotlightCard({
  className = '',
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
    el.style.setProperty('--spot-opacity', '1');
  };

  const handleLeave = () => {
    ref.current?.style.setProperty('--spot-opacity', '0');
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`spotlight-card ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Smooth IntersectionObserver staggered fade-in & slide-up reveal.
 */
export function ScrollReveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal-base ${visible ? 'reveal-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

/**
 * Animates numeric stat strings like "53+", "1,691+", "2.2K+" when scrolled into view.
 */
export function AnimatedCounter({ value }: { value: string }) {
  const parsed = parseStatValue(value);
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<string>(value);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!parsed.isNumeric) {
      setDisplay(value);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const startCount = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setDisplay(value);
        return;
      }

      const durationMs = 1100;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / durationMs);
        const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
        setDisplay(formatCounterValue(parsed.target * eased, parsed));
        if (t < 1) {
          requestAnimationFrame(step);
        } else {
          setDisplay(formatCounterValue(parsed.target, parsed));
        }
      };
      requestAnimationFrame(step);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          startCount();
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, parsed.isNumeric, parsed.target, parsed.decimals, parsed.suffix]);

  return <span ref={ref}>{display}</span>;
}
