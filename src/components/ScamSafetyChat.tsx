import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CHAT_CHROME,
  containsSensitiveDetails,
  createInitialSession,
  handleUserMessage,
  handleUserSelection,
  START_PATH_OPTIONS,
  type BotReply,
  type ChatOption,
  type ChatSession,
  type Language,
} from '../safetyChat';
import { MessageSquareIcon, RotateIcon, TrashIcon } from './Icons';

interface ScamSafetyChatProps {
  lang: Language;
}

type WidgetState = 'closed' | 'minimized' | 'open';
type FallbackStatus = 'none' | 'not_configured' | 'rate_limit' | 'unavailable';

interface TranscriptEntry {
  id: string;
  role: 'user' | 'assistant';
  /** Raw typed text (never stores sensitive values). */
  rawText?: string;
  /** Option label clicked by user (updates on EN/HI switch). */
  selectedOption?: ChatOption;
  /** True if user's typed message was masked for safety. */
  isMaskedSensitive?: boolean;
  /** Structured local bot reply (updates cleanly on EN/HI switch). */
  reply?: BotReply;
  /** Plain-text AI reply returned by /api/chat (Gemini). */
  aiText?: string;
  source?: 'local' | 'gemini';
}

const MAX_CHAT_CHARS = 600;

export function ScamSafetyChat({ lang }: ScamSafetyChatProps) {
  const c = CHAT_CHROME[lang];
  const [widgetState, setWidgetState] = useState<WidgetState>('closed');
  const [session, setSession] = useState<ChatSession>(createInitialSession);
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [hint, setHint] = useState<'none' | 'empty' | 'too_long'>('none');
  const [isLoading, setIsLoading] = useState(false);
  const [fallbackStatus, setFallbackStatus] = useState<FallbackStatus>('none');

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const isOpen = widgetState === 'open';
  const hasConversation = entries.length > 0;
  const activePathLabel = c.pathLabels[session.path];

  const cancelPendingRequest = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsLoading(false);
  };

  useEffect(() => {
    return () => cancelPendingRequest();
  }, []);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [entries.length, isLoading, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setWidgetState(hasConversation ? 'minimized' : 'closed');
        setHint('none');
        window.setTimeout(() => {
          launcherRef.current?.focus({ preventScroll: true });
        }, 0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, hasConversation]);

  const handleMinimize = () => {
    setWidgetState('minimized');
    setHint('none');
    window.setTimeout(() => {
      launcherRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const handleClose = () => {
    cancelPendingRequest();
    setWidgetState('closed');
    setDraft('');
    setHint('none');
    window.setTimeout(() => {
      launcherRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const handleStartOver = () => {
    cancelPendingRequest();
    setSession(createInitialSession());
    setEntries([]);
    setDraft('');
    setHint('none');
    setFallbackStatus('none');
    inputRef.current?.focus();
  };

  const pickOption = (option: ChatOption) => {
    cancelPendingRequest();
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const outcome = handleUserSelection(option, session);
    setSession(outcome.session);
    setHint('none');
    setEntries((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: 'user', selectedOption: option },
      { id: `a-${stamp}`, role: 'assistant', reply: outcome.reply, source: 'local' },
    ]);
  };

  const appendLocalFallback = (
    stamp: string,
    trimmed: string,
    nextStatus: FallbackStatus,
  ) => {
    const localOutcome = handleUserMessage(trimmed, session);
    setSession(localOutcome.session);
    setFallbackStatus(nextStatus);
    setEntries((prev) => [
      ...prev,
      {
        id: `a-${stamp}`,
        role: 'assistant',
        reply: localOutcome.reply,
        source: 'local',
      },
    ]);
  };

  const submitTyped = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    const trimmed = draft.trim();
    if (!trimmed) {
      setHint('empty');
      inputRef.current?.focus();
      return;
    }

    if (trimmed.length > MAX_CHAT_CHARS) {
      setHint('too_long');
      inputRef.current?.focus();
      return;
    }

    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Client-side guard: never send sensitive-looking codes/numbers to /api/chat.
    if (containsSensitiveDetails(trimmed)) {
      const safeOutcome = handleUserMessage(trimmed, session);
      setSession(safeOutcome.session);
      setHint('none');
      setDraft('');
      setEntries((prev) => [
        ...prev,
        { id: `u-${stamp}`, role: 'user', isMaskedSensitive: true },
        {
          id: `a-${stamp}`,
          role: 'assistant',
          reply: safeOutcome.reply,
          source: 'local',
        },
      ]);
      return;
    }

    // Build minimal conversation history (chat turns ONLY — never the scam checker text).
    const recentHistory = entries
      .slice(-6)
      .map((entry) => {
        if (entry.role === 'user') {
          if (entry.isMaskedSensitive) return null;
          const text = entry.selectedOption
            ? entry.selectedOption.label[lang]
            : entry.rawText ?? '';
          return text ? { role: 'user' as const, text: text.slice(0, 400) } : null;
        }
        const text = entry.aiText ?? entry.reply?.text[lang] ?? '';
        return text
          ? { role: 'assistant' as const, text: text.slice(0, 400) }
          : null;
      })
      .filter((item): item is { role: 'user' | 'assistant'; text: string } => item !== null);

    setHint('none');
    setDraft('');
    setEntries((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: 'user', rawText: trimmed },
    ]);
    setIsLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language: lang,
          path: session.path,
          context: {
            receivedChannel: session.receivedChannel,
            receivedAction: session.receivedAction,
            linkOutcome: session.linkOutcome,
          },
          history: recentHistory,
        }),
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      const data = (await res.json().catch(() => ({}))) as {
        reply?: unknown;
        error?: unknown;
      };

      if (res.ok && typeof data.reply === 'string' && data.reply.trim()) {
        setFallbackStatus('none');
        setSession((prev) => ({
          ...prev,
          turnCount: prev.turnCount + 1,
          lastResponseKey: 'gemini_reply',
        }));
        setEntries((prev) => [
          ...prev,
          {
            id: `a-${stamp}`,
            role: 'assistant',
            aiText: data.reply as string,
            source: 'gemini',
          },
        ]);
      } else {
        const nextStatus: FallbackStatus =
          data.error === 'missing_key' || res.status === 503
            ? 'not_configured'
            : data.error === 'rate_limit' || res.status === 429
              ? 'rate_limit'
              : 'unavailable';
        appendLocalFallback(stamp, trimmed, nextStatus);
      }
    } catch {
      if (controller.signal.aborted) return;
      appendLocalFallback(stamp, trimmed, 'unavailable');
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setIsLoading(false);
      }
    }
  };

  const placeholder =
    session.path === 'learn'
      ? c.placeholderLearn
      : session.path === 'received'
        ? c.placeholderReceived
        : session.path === 'link'
          ? c.placeholderLink
          : c.placeholderMenu;

  const turnCount = Math.ceil(entries.length / 2);
  const lastBotIndex = (() => {
    for (let i = entries.length - 1; i >= 0; i--) {
      if (entries[i].role === 'assistant') return i;
    }
    return -1;
  })();

  const statusText =
    fallbackStatus === 'not_configured'
      ? c.statusNotConfigured
      : fallbackStatus === 'rate_limit'
        ? c.statusRateLimit
        : fallbackStatus === 'unavailable'
          ? c.statusUnavailable
          : '';

  return (
    <div className="floating-chat-root">
      {isOpen && (
        <section
          id="scam-safety-chat-panel"
          className="floating-chat-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="safety-chat-dialog-title"
        >
          <header className="fc-header">
            <div className="fc-header-title">
              <MessageSquareIcon className="mini-icon fc-header-icon" />
              <div>
                <h2 id="safety-chat-dialog-title">{c.title}</h2>
                <span className="fc-header-sub">
                  {session.path === 'menu' ? c.badge : activePathLabel}
                </span>
              </div>
            </div>

            <div className="fc-header-actions">
              {(session.path !== 'menu' || hasConversation) && (
                <button
                  type="button"
                  className="fc-icon-btn"
                  onClick={handleStartOver}
                  aria-label={c.startOver}
                  title={c.startOver}
                >
                  <RotateIcon className="mini-icon" />
                </button>
              )}
              {hasConversation && (
                <button
                  type="button"
                  className="fc-icon-btn"
                  onClick={handleStartOver}
                  aria-label={c.clear}
                  title={c.clear}
                >
                  <TrashIcon className="mini-icon" />
                </button>
              )}
              <button
                type="button"
                className="fc-icon-btn"
                onClick={handleMinimize}
                aria-label={c.minimise}
                title={c.minimise}
              >
                <span aria-hidden="true" className="fc-glyph">
                  −
                </span>
              </button>
              <button
                type="button"
                className="fc-icon-btn"
                onClick={handleClose}
                aria-label={c.close}
                title={c.close}
              >
                <span aria-hidden="true" className="fc-glyph">
                  ×
                </span>
              </button>
            </div>
          </header>

          {session.path !== 'menu' && (
            <div className="fc-path-strip">
              <span className="fc-path-pill">{activePathLabel}</span>
              <button
                type="button"
                className="fc-switch-btn"
                onClick={handleStartOver}
              >
                {c.switchPath}
              </button>
            </div>
          )}

          {statusText && (
            <div className="fc-status-note" role="status">
              {statusText}
            </div>
          )}

          <div ref={scrollBodyRef} className="fc-body">
            {session.path === 'menu' && !hasConversation && (
              <div className="fc-menu">
                <p className="fc-welcome">{c.menuIntro}</p>
                <div className="fc-path-choices" role="group" aria-label={c.title}>
                  {START_PATH_OPTIONS.map((option, idx) => (
                    <button
                      key={option.id}
                      type="button"
                      className="fc-path-btn"
                      onClick={() => pickOption(option)}
                    >
                      <span className="fc-path-num" aria-hidden="true">
                        {idx + 1}
                      </span>
                      <span>{option.label[lang]}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {hasConversation && (
              <div
                className="fc-log fc-log-open"
                role="log"
                aria-live="polite"
                aria-label={c.logAria}
              >
                {entries.map((entry, index) => {
                  if (entry.role === 'user') {
                    const userText = entry.isMaskedSensitive
                      ? c.hiddenSensitive
                      : entry.selectedOption
                        ? entry.selectedOption.label[lang]
                        : (entry.rawText ?? '');
                    return (
                      <div key={entry.id} className="ask-msg ask-msg-user">
                        <span className="ask-msg-sender">{c.you}</span>
                        <p>{userText}</p>
                      </div>
                    );
                  }

                  if (entry.source === 'gemini' && entry.aiText) {
                    return (
                      <div key={entry.id} className="ask-msg ask-msg-assistant">
                        <span className="ask-msg-sender">{c.botAi}</span>
                        <p className="fc-ai-text">{entry.aiText}</p>
                      </div>
                    );
                  }

                  const reply = entry.reply;
                  if (!reply) return null;
                  const showOptions =
                    index === lastBotIndex && reply.options.length > 0 && !isLoading;

                  return (
                    <div key={entry.id} className="ask-msg ask-msg-assistant">
                      <span className="ask-msg-sender">{c.bot}</span>
                      <p>{reply.text[lang]}</p>
                      {reply.followUp && (
                        <p className="fc-followup">{reply.followUp[lang]}</p>
                      )}
                      {showOptions && (
                        <div className="fc-inline-options" role="group">
                          {reply.options.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              className="ask-chip fc-chip"
                              onClick={() => pickOption(opt)}
                            >
                              {opt.label[lang]}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="ask-msg ask-msg-assistant fc-loading" role="status">
                    <span className="ask-msg-sender">{c.botAi}</span>
                    <p>{c.thinking}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <footer className="fc-footer">
            <form className="fc-form" onSubmit={submitTyped} noValidate>
              <input
                ref={inputRef}
                type="text"
                className="ask-input"
                value={draft}
                maxLength={MAX_CHAT_CHARS + 40}
                placeholder={placeholder}
                aria-label={c.inputAria}
                disabled={isLoading}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (hint !== 'none') setHint('none');
                }}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm ask-send"
                disabled={isLoading}
              >
                {c.send}
              </button>
            </form>

            {hint === 'empty' && (
              <p className="ask-hint" role="alert">
                {c.emptyHint}
              </p>
            )}
            {hint === 'too_long' && (
              <p className="ask-hint" role="alert">
                {c.tooLongHint}
              </p>
            )}

            <p className="fc-disclaimer">{c.disclaimer}</p>
          </footer>
        </section>
      )}

      {!isOpen && (
        <button
          ref={launcherRef}
          type="button"
          className="floating-chat-launcher"
          aria-expanded="false"
          aria-controls="scam-safety-chat-panel"
          aria-label={
            widgetState === 'minimized' && hasConversation
              ? `${c.title} (${turnCount}) — ${c.launcherStart}`
              : `${c.title} — ${c.launcherStart}`
          }
          onClick={() => setWidgetState('open')}
        >
          <MessageSquareIcon className="fc-launcher-icon" />
          <span className="fc-launcher-text">{c.title}</span>
          {widgetState === 'minimized' && hasConversation && (
            <span className="fc-launcher-badge" aria-hidden="true">
              {turnCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
