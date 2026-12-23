import { useEffect, useState, type FormEvent } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  Link2,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { ExtraTranslations } from '../data/extraTranslations';
import { compressImageFile, type ImageSlotKey } from '../lib/adminImages';
import { isSafeHttpUrl } from '../utils/i18nHelpers';
import { SafeImage } from './SafeImage';

interface AdminBannerProps {
  extra: ExtraTranslations['admin'];
  onResetAll: () => void;
  onExit: () => void;
}

export function AdminTopBanner({ extra, onResetAll, onExit }: AdminBannerProps) {
  return (
    <div className="sticky top-[3px] z-[60] bg-gradient-to-r from-[#2B1055] via-[#6A1B9A] to-[#0E4A5C] text-white border-b border-[#00F5D4]/40 shadow-lg shadow-[#00F5D4]/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#00F5D4] shrink-0" />
          <span>{extra.bannerText}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{extra.resetAllBtn}</span>
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#00F5D4] text-[#0A0814] hover:bg-[#49FBE3] transition-colors cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{extra.exitBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

interface AdminLoginModalProps {
  open: boolean;
  needsClaim: boolean;
  extra: ExtraTranslations['admin'];
  onClose: () => void;
  onSuccess: (token: string) => void;
}

export function AdminLoginModal({
  open,
  needsClaim,
  extra,
  onClose,
  onSuccess,
}: AdminLoginModalProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) {
      setPassword('');
      setConfirmPassword('');
      setError(null);
      setShake(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const triggerError = (msg: string) => {
    setError(msg);
    setShake(false);
    window.setTimeout(() => setShake(true), 10);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);

    if (needsClaim) {
      if (password.length < 6) {
        triggerError(extra.passwordTooShort);
        return;
      }
      if (password !== confirmPassword) {
        triggerError(extra.passwordMismatch);
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint = needsClaim ? '/api/admin/claim' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        if (res.status === 429) {
          triggerError(extra.rateLimited);
        } else if (res.status === 404 || res.status === 405) {
          triggerError(data.error || 'Admin backend is not available on static hosting.');
        } else {
          triggerError(extra.wrongPassword);
        }
        return;
      }
      setPassword('');
      setConfirmPassword('');
      onSuccess(data.token);
    } catch {
      triggerError(extra.wrongPassword);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-login-title"
      onClick={onClose}
    >
      <div
        className={`chat-spring-in relative w-full max-w-md rounded-3xl p-6 sm:p-8 bg-white/95 dark:bg-[#0E0C22]/95 border border-black/12 dark:border-[#9D4EDD]/40 shadow-2xl ${
          shake ? 'animate-shake' : ''
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={extra.cancelBtn}
          className="absolute top-4 end-4 w-9 h-9 rounded-full flex items-center justify-center text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-12 h-12 rounded-2xl bg-[#6A1B9A]/10 dark:bg-[#00F5D4]/15 border border-[#6A1B9A]/20 dark:border-[#00F5D4]/30 flex items-center justify-center text-[#6A1B9A] dark:text-[#00F5D4] mb-4">
          <Lock className="w-5 h-5" />
        </div>

        <h3 id="admin-login-title" className="text-xl font-bold text-[#12121A] dark:text-white mb-1.5">
          {needsClaim ? extra.claimTitle : extra.loginTitle}
        </h3>
        <p className="text-sm text-[#4B5563] dark:text-[#A8A2C5] mb-6 leading-relaxed">
          {needsClaim ? extra.claimSubtitle : extra.loginSubtitle}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={extra.passwordPlaceholder}
              autoFocus
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full px-4 py-3 pe-11 rounded-xl text-sm bg-black/[0.035] dark:bg-white/[0.06] border border-black/12 dark:border-white/15 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
            />
            <button
              type="button"
              onClick={() => setShowPwd((p) => !p)}
              aria-label={showPwd ? extra.hidePassword : extra.showPassword}
              className="absolute inset-y-0 end-3 flex items-center text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#12121A] dark:hover:text-white cursor-pointer"
            >
              {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {needsClaim && (
            <input
              type={showPwd ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder={extra.confirmPlaceholder}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className="w-full px-4 py-3 rounded-xl text-sm bg-black/[0.035] dark:bg-white/[0.06] border border-black/12 dark:border-white/15 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
            />
          )}

          {error && (
            <p className="text-xs font-semibold text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              {extra.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={!password || submitting}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] disabled:opacity-50 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {needsClaim ? extra.createBtn : extra.unlockBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface ImageEditorModalProps {
  slot: ImageSlotKey | null;
  currentUrl: string;
  defaultUrl: string;
  extra: ExtraTranslations['admin'];
  onClose: () => void;
  onSave: (slot: ImageSlotKey, url: string | null) => Promise<void>;
}

export function ImageEditorModal({
  slot,
  currentUrl,
  defaultUrl,
  extra,
  onClose,
  onSave,
}: ImageEditorModalProps) {
  const [previewUrl, setPreviewUrl] = useState(currentUrl);
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setPreviewUrl(currentUrl);
    setUrlInput('');
    setError(null);
  }, [slot, currentUrl]);

  useEffect(() => {
    if (!slot) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [slot, onClose]);

  if (!slot) return null;

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const compressed = await compressImageFile(file);
      setPreviewUrl(compressed);
    } catch {
      setError(extra.uploadError);
    } finally {
      setBusy(false);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed || !isSafeHttpUrl(trimmed) || !trimmed.startsWith('https://')) {
      setError(extra.invalidUrl);
      return;
    }
    setError(null);
    setPreviewUrl(trimmed);
  };

  const handleConfirmSave = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSave(slot, previewUrl === defaultUrl ? null : previewUrl);
      onClose();
    } catch {
      setError(extra.uploadError);
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      await onSave(slot, null);
      onClose();
    } catch {
      setError(extra.uploadError);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-editor-title"
      onClick={onClose}
    >
      <div
        className="chat-spring-in relative w-full max-w-lg rounded-3xl p-6 sm:p-7 bg-white/95 dark:bg-[#0E0C22]/95 border border-black/12 dark:border-[#00F5D4]/35 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={extra.cancelBtn}
          className="absolute top-4 end-4 w-9 h-9 rounded-full flex items-center justify-center text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <h3 id="image-editor-title" className="text-lg sm:text-xl font-bold text-[#12121A] dark:text-white mb-1">
          {extra.modalTitle}
        </h3>
        <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-4">
          {extra.slotNames[slot]}
        </p>

        {/* Live Preview */}
        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#141126] border border-black/10 dark:border-white/15 mb-5">
          <SafeImage
            src={previewUrl}
            alt={extra.slotNames[slot]}
            fallbackTitle={extra.slotNames[slot]}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Upload from device */}
        <label className="flex flex-col items-center justify-center gap-1.5 px-4 py-4 rounded-2xl border-2 border-dashed border-[#6A1B9A]/35 dark:border-[#00F5D4]/40 bg-[#6A1B9A]/[0.04] dark:bg-[#00F5D4]/[0.04] hover:bg-[#6A1B9A]/[0.08] dark:hover:bg-[#00F5D4]/[0.08] transition-colors cursor-pointer mb-4">
          <Upload className="w-5 h-5 text-[#6A1B9A] dark:text-[#00F5D4]" />
          <span className="text-sm font-semibold text-[#12121A] dark:text-white">
            {extra.uploadLabel}
          </span>
          <span className="text-xs text-[#4B5563] dark:text-[#A8A2C5]">{extra.uploadHint}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => void handleFileChange(e.target.files?.[0])}
          />
        </label>

        {/* Or paste direct HTTPS URL */}
        <div className="space-y-2 mb-5">
          <label className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE] inline-flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            <span>{extra.orUrlLabel}</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="url"
              dir="ltr"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={extra.urlPlaceholder}
              className="flex-1 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-black/[0.035] dark:bg-white/[0.06] border border-black/12 dark:border-white/15 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
            />
            <button
              type="button"
              onClick={handleApplyUrl}
              className="px-3.5 py-2.5 rounded-xl text-xs font-semibold border border-[#6A1B9A]/25 dark:border-[#00F5D4]/35 text-[#6A1B9A] dark:text-[#00F5D4] hover:bg-[#6A1B9A]/10 dark:hover:bg-[#00F5D4]/10 transition-colors cursor-pointer whitespace-nowrap"
            >
              {extra.applyUrlBtn}
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs font-semibold text-red-600 dark:text-red-400 mb-4" role="alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-black/8 dark:border-white/10">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleReset()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{extra.resetSingleBtn}</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
            >
              {extra.cancelBtn}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleConfirmSave()}
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] disabled:opacity-50 hover:opacity-95 transition-opacity cursor-pointer"
            >
              {extra.saveBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Floating overlay button shown on editable images ONLY when Admin Mode is active.
 */
export function AdminEditOverlayButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        e.preventDefault();
        onClick();
      }}
      className="absolute top-3 start-3 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-[#0A0814]/88 text-[#00F5D4] border border-[#00F5D4]/60 shadow-lg hover:bg-[#00F5D4] hover:text-[#0A0814] transition-colors cursor-pointer backdrop-blur-md"
    >
      <Camera className="w-3.5 h-3.5 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
