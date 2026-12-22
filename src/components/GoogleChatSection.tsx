import { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertCircle,
  ExternalLink,
  LogOut,
  MessageSquare,
  RefreshCw,
  Send,
} from 'lucide-react';
import { GOOGLE_CHAT_CONSOLE_URL, type TranslationPack } from '../data/translations';
import {
  clearCachedToken,
  googleSignIn,
  initAuth,
  logout,
} from '../lib/googleChatAuth';
import { GoogleMark } from './BrandIcons';

interface GoogleChatSectionProps {
  t: TranslationPack;
}

interface ChatSpace {
  name: string;
  displayName?: string;
  spaceType?: string;
  singleUserBotDm?: boolean;
}

interface ChatMessage {
  name: string;
  text?: string;
  createTime?: string;
  sender?: {
    displayName?: string;
    type?: string;
  };
}

export function GoogleChatSection({ t }: GoogleChatSectionProps) {
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [needsAuth, setNeedsAuth] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [spaces, setSpaces] = useState<ChatSpace[]>([]);
  const [selectedSpace, setSelectedSpace] = useState<ChatSpace | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingSpaces, setLoadingSpaces] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [chatError, setChatError] = useState<'app_not_found' | 'generic' | 'session_expired' | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const [draft, setDraft] = useState('');
  const [pendingSendText, setPendingSendText] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleUnauthorized = useCallback(() => {
    clearCachedToken();
    setToken(null);
    setNeedsAuth(true);
    setSpaces([]);
    setSelectedSpace(null);
    setMessages([]);
    setChatError('session_expired');
    setErrorDetail(null);
  }, []);

  const fetchSpaces = useCallback(
    async (accessToken: string) => {
      setLoadingSpaces(true);
      setChatError(null);
      setErrorDetail(null);
      try {
        const res = await fetch('https://chat.googleapis.com/v1/spaces?pageSize=25', {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (res.status === 404) {
          setChatError('app_not_found');
          setErrorDetail(data?.error?.message || null);
          setSpaces([]);
          return;
        }
        if (!res.ok) {
          setChatError('generic');
          setErrorDetail(data?.error?.message || null);
          setSpaces([]);
          return;
        }
        const list: ChatSpace[] = Array.isArray(data.spaces) ? data.spaces : [];
        setSpaces(list);
        if (list.length > 0) {
          setSelectedSpace((prev) =>
            prev && list.some((s) => s.name === prev.name) ? prev : list[0]
          );
        } else {
          setSelectedSpace(null);
          setMessages([]);
        }
      } catch {
        setChatError('generic');
      } finally {
        setLoadingSpaces(false);
      }
    },
    [handleUnauthorized]
  );

  const fetchMessages = useCallback(
    async (spaceName: string, accessToken: string) => {
      setLoadingMessages(true);
      setChatError(null);
      setErrorDetail(null);
      try {
        const res = await fetch(
          `https://chat.googleapis.com/v1/${spaceName}/messages?pageSize=30`,
          { headers: { Authorization: `Bearer ${accessToken}` } }
        );
        if (res.status === 401) {
          handleUnauthorized();
          return;
        }
        const data = await res.json().catch(() => ({}));
        if (res.status === 404) {
          setChatError('app_not_found');
          setErrorDetail(data?.error?.message || null);
          setMessages([]);
          return;
        }
        if (!res.ok) {
          setChatError('generic');
          setErrorDetail(data?.error?.message || null);
          setMessages([]);
          return;
        }
        setMessages(Array.isArray(data.messages) ? data.messages : []);
      } catch {
        setChatError('generic');
      } finally {
        setLoadingMessages(false);
      }
    },
    [handleUnauthorized]
  );

  useEffect(() => {
    const unsubscribe = initAuth(
      (signedInUser, accessToken) => {
        setUser(signedInUser);
        setToken(accessToken);
        setNeedsAuth(false);
        setIsCheckingAuth(false);
        void fetchSpaces(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setNeedsAuth(true);
        setIsCheckingAuth(false);
      }
    );
    return unsubscribe;
  }, [fetchSpaces]);

  useEffect(() => {
    if (selectedSpace && token) {
      void fetchMessages(selectedSpace.name, token);
    }
  }, [selectedSpace, token, fetchMessages]);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setAuthNotice(null);
    setChatError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
        await fetchSpaces(result.accessToken);
      }
    } catch {
      setAuthNotice(t.googleChat.authErrorNotice);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setSpaces([]);
    setSelectedSpace(null);
    setMessages([]);
    setChatError(null);
    setErrorDetail(null);
  };

  const requestSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !selectedSpace || !token) return;
    setPendingSendText(text);
  };

  const confirmAndSendMessage = async () => {
    if (!pendingSendText || !selectedSpace || !token) return;
    setIsSending(true);
    setChatError(null);
    setErrorDetail(null);
    try {
      const res = await fetch(`https://chat.googleapis.com/v1/${selectedSpace.name}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text: pendingSendText }),
      });
      if (res.status === 401) {
        handleUnauthorized();
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.status === 404) {
        setChatError('app_not_found');
        setErrorDetail(data?.error?.message || null);
        return;
      }
      if (!res.ok) {
        setChatError('generic');
        setErrorDetail(data?.error?.message || null);
        return;
      }
      setDraft('');
      setPendingSendText(null);
      await fetchMessages(selectedSpace.name, token);
    } catch {
      setChatError('generic');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="google-chat" className="py-12 sm:py-16 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-surface light-elevated rounded-3xl p-6 sm:p-9 lg:p-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-2.5">
                {t.googleChat.kicker}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#12121A] dark:text-white mb-2.5">
                {t.googleChat.title}
              </h2>
              <p className="text-sm sm:text-base text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed">
                {t.googleChat.subtitle}
              </p>
            </div>

            {!needsAuth && user && (
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A8A2C5] truncate max-w-[200px]">
                  {user.email || user.displayName}
                </span>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-black/10 dark:border-white/15 hover:bg-black/5 dark:hover:bg-white/6 text-[#12121A] dark:text-white cursor-pointer whitespace-nowrap"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t.googleChat.signOut}</span>
                </button>
              </div>
            )}
          </div>

          {/* Prerequisite banner */}
          <div className="rounded-2xl p-4 sm:p-5 bg-black/[0.03] dark:bg-white/[0.04] border border-black/8 dark:border-white/10 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-xs sm:text-sm text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed">
              {t.googleChat.prereqNote}
            </p>
            <a
              href={GOOGLE_CHAT_CONSOLE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] hover:underline whitespace-nowrap shrink-0"
            >
              <span>{t.googleChat.consoleLinkLabel.replace(/ ↗$/, '')}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {isCheckingAuth ? (
            <div className="h-44 rounded-2xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] flex items-center justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[#6A1B9A] dark:border-[#00F5D4] border-t-transparent animate-spin" />
            </div>
          ) : needsAuth ? (
            <div className="rounded-2xl border border-dashed border-black/15 dark:border-white/15 bg-white/60 dark:bg-white/[0.02] p-8 sm:p-10 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-[#6A1B9A]/10 dark:bg-[#9D4EDD]/18 text-[#6A1B9A] dark:text-[#00F5D4] flex items-center justify-center mb-4">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-[#12121A] dark:text-white mb-2">
                {t.googleChat.signedOutTitle}
              </h3>
              <p className="text-sm text-[#4B5563] dark:text-[#A8A2C5] max-w-md mb-6 leading-relaxed">
                {t.googleChat.signedOutDesc}
              </p>

              {(authNotice || chatError === 'session_expired') && (
                <div className="mb-5 px-4 py-2.5 rounded-xl text-xs bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-200 max-w-md">
                  {authNotice || t.googleChat.sessionExpired}
                </div>
              )}

              <button
                type="button"
                onClick={handleLogin}
                disabled={isLoggingIn}
                className="gsi-material-button"
              >
                <GoogleMark className="w-5 h-5" />
                <span>{isLoggingIn ? t.googleChat.signingIn : t.googleChat.signInBtn}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {chatError === 'app_not_found' && (
                <div className="rounded-2xl p-5 bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
                  <div className="space-y-1.5 text-sm">
                    <h4 className="font-bold text-[#12121A] dark:text-white">
                      {t.googleChat.appNotFoundTitle}
                    </h4>
                    <p className="text-[#4B5563] dark:text-[#C5C0DE]">{t.googleChat.appNotFoundBody}</p>
                    {errorDetail && (
                      <p dir="ltr" className="text-xs font-mono opacity-80 text-start">
                        {errorDetail}
                      </p>
                    )}
                    <a
                      href={GOOGLE_CHAT_CONSOLE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] hover:underline pt-1"
                    >
                      <span>{t.googleChat.consoleLinkLabel.replace(/ ↗$/, '')}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              )}

              {chatError === 'generic' && (
                <div className="rounded-2xl p-4 bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-4 text-sm">
                  <span className="text-red-700 dark:text-red-200">
                    {errorDetail || t.googleChat.genericError}
                  </span>
                  {token && (
                    <button
                      type="button"
                      onClick={() => void fetchSpaces(token)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-500/15 text-red-700 dark:text-red-200 cursor-pointer whitespace-nowrap"
                    >
                      {t.googleChat.refresh}
                    </button>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Spaces column */}
                <div className="lg:col-span-4 rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-black/20 p-4 flex flex-col">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold text-[#4B5563] dark:text-[#A8A2C5]">
                      {t.googleChat.spacesLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => token && void fetchSpaces(token)}
                      disabled={loadingSpaces}
                      aria-label={t.googleChat.refresh}
                      className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/8 text-[#4B5563] dark:text-[#A8A2C5] cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingSpaces ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {loadingSpaces ? (
                    <div className="space-y-2">
                      <div className="h-10 rounded-xl bg-black/5 dark:bg-white/6 animate-pulse" />
                      <div className="h-10 rounded-xl bg-black/5 dark:bg-white/6 animate-pulse" />
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] pt-1">
                        {t.googleChat.loadingSpaces}
                      </p>
                    </div>
                  ) : spaces.length === 0 ? (
                    <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] py-6 text-center">
                      {t.googleChat.noSpaces}
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-72 overflow-y-auto">
                      {spaces.map((space) => {
                        const active = selectedSpace?.name === space.name;
                        const label = space.displayName || space.name.split('/').pop() || space.name;
                        return (
                          <button
                            key={space.name}
                            type="button"
                            onClick={() => setSelectedSpace(space)}
                            className={`w-full text-start px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer truncate ${
                              active
                                ? 'bg-[#6A1B9A] dark:bg-[#7B2CBF] text-white'
                                : 'text-[#12121A] dark:text-[#E8E4F8] hover:bg-black/5 dark:hover:bg-white/8'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Messages column */}
                <div className="lg:col-span-8 rounded-2xl border border-black/10 dark:border-white/10 bg-white/60 dark:bg-black/20 p-4 flex flex-col min-h-[300px]">
                  {!selectedSpace ? (
                    <div className="flex-1 flex items-center justify-center text-sm text-[#4B5563] dark:text-[#A8A2C5]">
                      {t.googleChat.selectSpacePrompt}
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between pb-3 mb-3 border-b border-black/8 dark:border-white/10">
                        <span className="text-sm font-bold text-[#12121A] dark:text-white truncate">
                          {selectedSpace.displayName || selectedSpace.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => token && void fetchMessages(selectedSpace.name, token)}
                          disabled={loadingMessages}
                          className="text-xs text-[#6A1B9A] dark:text-[#00F5D4] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          {t.googleChat.refresh}
                        </button>
                      </div>

                      <div className="flex-1 space-y-3 max-h-64 overflow-y-auto mb-4">
                        {loadingMessages ? (
                          <div className="space-y-2.5">
                            <div className="h-12 rounded-xl bg-black/5 dark:bg-white/6 animate-pulse" />
                            <div className="h-12 w-3/4 rounded-xl bg-black/5 dark:bg-white/6 animate-pulse" />
                            <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5]">
                              {t.googleChat.loadingMessages}
                            </p>
                          </div>
                        ) : messages.length === 0 ? (
                          <p className="text-sm text-[#4B5563] dark:text-[#A8A2C5] text-center py-8">
                            {t.googleChat.noMessages}
                          </p>
                        ) : (
                          messages.map((msg) => (
                            <div
                              key={msg.name}
                              className="rounded-xl p-3 bg-white dark:bg-white/[0.04] border border-black/8 dark:border-white/8"
                            >
                              <div className="flex items-center justify-between gap-2 text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-1">
                                <span className="font-semibold text-[#12121A] dark:text-white">
                                  {msg.sender?.displayName || 'Workspace User'}
                                </span>
                                {msg.createTime && (
                                  <span className="font-mono-tabular">
                                    {new Date(msg.createTime).toLocaleTimeString([], {
                                      hour: '2-digit',
                                      minute: '2-digit',
                                    })}
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-[#12121A] dark:text-[#E8E4F8] whitespace-pre-wrap">
                                {msg.text || ''}
                              </p>
                            </div>
                          ))
                        )}
                      </div>

                      <form onSubmit={requestSendMessage} className="flex items-center gap-2 pt-2 border-t border-black/8 dark:border-white/10">
                        <input
                          type="text"
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          placeholder={t.googleChat.messagePlaceholder}
                          className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#0A0814] border border-black/12 dark:border-white/15 text-[#12121A] dark:text-white placeholder:text-[#4B5563]/70 dark:placeholder:text-[#A8A2C5]/60 focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                        />
                        <button
                          type="submit"
                          disabled={!draft.trim() || isSending}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] disabled:opacity-50 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="w-4 h-4" />
                          <span>{t.googleChat.send}</span>
                        </button>
                      </form>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Explicit Confirmation Dialog before posting message to Google Chat */}
      {pendingSendText !== null && selectedSpace && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-send-title"
          onClick={() => !isSending && setPendingSendText(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0E0C22] border border-black/10 dark:border-white/15 p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-send-title" className="text-lg font-bold text-[#12121A] dark:text-white mb-2">
              {t.googleChat.confirmSendTitle}
            </h3>
            <p className="text-sm text-[#4B5563] dark:text-[#A8A2C5] mb-3">
              {t.googleChat.confirmSendBody}
            </p>
            <div className="rounded-xl p-3 bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10 text-sm text-[#12121A] dark:text-white mb-5 whitespace-pre-wrap">
              {pendingSendText}
            </div>
            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSending}
                onClick={() => setPendingSendText(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/6 cursor-pointer"
              >
                {t.googleChat.confirmCancel}
              </button>
              <button
                type="button"
                disabled={isSending}
                onClick={() => void confirmAndSendMessage()}
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] disabled:opacity-60 cursor-pointer"
              >
                {isSending ? '...' : t.googleChat.confirmProceed}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
