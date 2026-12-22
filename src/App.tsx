import { useCallback, useEffect, useRef, useState } from 'react';
import { IMAGE_PATHS, translations } from './data/translations';
import { extraTranslations } from './data/extraTranslations';
import type { ImageOverridesMap, ImageSlotKey } from './lib/adminImages';
import { getDirection, getHtmlLang, type Lang } from './utils/i18nHelpers';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { MarqueeBar } from './components/MarqueeBar';
import { AboutBentoSection } from './components/AboutBentoSection';
import { EngineeringToolsSection } from './components/EngineeringToolsSection';
import { VideosSection } from './components/VideosSection';
import { AiCourseSection } from './components/AiCourseSection';
import { PromptLibrarySection } from './components/PromptLibrarySection';
import { FaqAccordionSection } from './components/FaqAccordionSection';
import { GoogleChatSection } from './components/GoogleChatSection';
import { FooterSection } from './components/FooterSection';
import { KurdishChatbot } from './components/KurdishChatbot';
import { BackToTopButton, ScrollProgressBar } from './components/MotionPrimitives';
import { ToastBanner, type ToastState } from './components/ToastBanner';
import {
  AdminLoginModal,
  AdminTopBanner,
  ImageEditorModal,
} from './components/AdminImageManager';

const THEME_STORAGE_KEY = 'eng-zana-theme';
const LANG_STORAGE_KEY = 'eng-zana-lang';

function readInitialTheme(): boolean {
  if (typeof window === 'undefined') return true;
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'light') return false;
  return true; // Default: Dark Mode
}

function readInitialLang(): Lang {
  if (typeof window === 'undefined') return 'ku';
  const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
  if (saved === 'ku' || saved === 'ar' || saved === 'en') {
    return saved;
  }
  return 'ku'; // Default: Central Kurdish (Sorani)
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(readInitialTheme);
  const [lang, setLang] = useState<Lang>(readInitialLang);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [imageOverrides, setImageOverrides] = useState<ImageOverridesMap>({});

  // Admin session Bearer token stored strictly in React memory (never localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [needsClaim, setNeedsClaim] = useState(false);
  const [editingSlot, setEditingSlot] = useState<ImageSlotKey | null>(null);

  const t = translations[lang];
  const extra = extraTranslations[lang];
  const isAdmin = Boolean(adminToken);

  const showToast = useCallback((message: string, tone: 'success' | 'info' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  }, [isDark]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('dir', getDirection(lang));
    root.setAttribute('lang', getHtmlLang(lang));
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  }, [lang]);

  useEffect(() => {
    let active = true;
    fetch('/api/site-images')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { images?: ImageOverridesMap } | null) => {
        if (active && data?.images && typeof data.images === 'object') {
          setImageOverrides(data.images);
        }
      })
      .catch(() => {
        // Keep bundled default images when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const openAdminLogin = useCallback(async () => {
    if (adminToken) return;
    try {
      const res = await fetch('/api/admin/status');
      const data = (await res.json().catch(() => ({}))) as { needsClaim?: boolean };
      setNeedsClaim(data.needsClaim === true);
    } catch {
      setNeedsClaim(false);
    }
    setLoginOpen(true);
  }, [adminToken]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        void openAdminLogin();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openAdminLogin]);

  const handleExitAdmin = async () => {
    const token = adminToken;
    setAdminToken(null);
    setEditingSlot(null);
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {
        // Ignore network errors on logout
      });
    }
  };

  const handleSaveImage = async (slot: ImageSlotKey, url: string | null) => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/images', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ slot, url }),
    });
    if (res.status === 401) {
      setAdminToken(null);
      setEditingSlot(null);
      setLoginOpen(true);
      throw new Error('Unauthorized');
    }
    const data = (await res.json().catch(() => ({}))) as { images?: ImageOverridesMap };
    if (!res.ok || !data.images) {
      throw new Error('Failed to save image');
    }
    setImageOverrides(data.images);
    showToast(url === null ? extra.admin.resetToast : extra.admin.updatedToast, 'success');
  };

  const handleResetAllImages = async () => {
    if (!adminToken) return;
    const res = await fetch('/api/admin/images', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.status === 401) {
      setAdminToken(null);
      setEditingSlot(null);
      setLoginOpen(true);
      return;
    }
    if (res.ok) {
      setImageOverrides({});
      showToast(extra.admin.resetAllToast, 'info');
    }
  };

  const currentEditDefaultUrl = editingSlot ? IMAGE_PATHS[editingSlot] : '';
  const currentEditUrl = editingSlot ? imageOverrides[editingSlot] || IMAGE_PATHS[editingSlot] : '';

  return (
    <div className="min-h-screen blueprint-grid blueprint-grid-deep text-[#12121A] dark:text-white transition-colors duration-300 flex flex-col">
      <ScrollProgressBar />

      {isAdmin && (
        <AdminTopBanner
          extra={extra.admin}
          onResetAll={() => void handleResetAllImages()}
          onExit={() => void handleExitAdmin()}
        />
      )}

      <Navbar
        lang={lang}
        onLangChange={setLang}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        t={t}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          t={t}
          imageOverrides={imageOverrides}
          isAdmin={isAdmin}
          editLabel={extra.admin.editOverlay}
          onEditImage={setEditingSlot}
        />
        <MarqueeBar items={t.marquee} />
        <AboutBentoSection t={t} />
        <EngineeringToolsSection extra={extra.tools} />
        <VideosSection
          t={t}
          imageOverrides={imageOverrides}
          isAdmin={isAdmin}
          editLabel={extra.admin.editOverlay}
          onEditImage={setEditingSlot}
        />
        <AiCourseSection
          t={t}
          imageOverrides={imageOverrides}
          isAdmin={isAdmin}
          editLabel={extra.admin.editOverlay}
          onEditImage={setEditingSlot}
          onNotifyCopy={() => showToast(extra.copiedToast, 'success')}
        />
        <PromptLibrarySection
          extra={extra.promptLibrary}
          onNotifyCopy={() => showToast(extra.copiedToast, 'success')}
        />
        <FaqAccordionSection extra={extra.faq} />
        <GoogleChatSection t={t} />
      </main>

      <FooterSection
        t={t}
        adminLockTooltip={extra.admin.lockTooltip}
        onOpenAdminLogin={() => void openAdminLogin()}
      />

      <BackToTopButton isRtl={lang !== 'en'} label={extra.backToTop} />

      <KurdishChatbot
        uiLang={lang}
        t={t}
        extra={{
          copiedToast: extra.copiedToast,
          copyMessage: extra.copyMessage,
          voiceStart: extra.voiceStart,
          voiceListening: extra.voiceListening,
          voiceUnsupported: extra.voiceUnsupported,
        }}
        onToast={showToast}
      />

      <ToastBanner toast={toast} />

      <AdminLoginModal
        open={loginOpen}
        needsClaim={needsClaim}
        extra={extra.admin}
        onClose={() => setLoginOpen(false)}
        onSuccess={(token) => {
          setAdminToken(token);
          setNeedsClaim(false);
          setLoginOpen(false);
        }}
      />

      <ImageEditorModal
        slot={editingSlot}
        currentUrl={currentEditUrl}
        defaultUrl={currentEditDefaultUrl}
        extra={extra.admin}
        onClose={() => setEditingSlot(null)}
        onSave={handleSaveImage}
      />
    </div>
  );
}
