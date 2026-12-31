import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CHAT_CHROME,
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
}

export function ScamSafetyChat({ lang }: ScamSafetyChatProps) {
  const c = CHAT_CHROME[lang];
  const [widgetState, setWidgetState] = useState<WidgetState>('closed');
  const [session, setSession] = useState<ChatSession>(createInitialSession);
  const [entries, setEntries] = useState<TranscriptEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [showEmptyHint, setShowEmptyHint] = useState(false);

  const launcherRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);

  const isOpen = widgetState === 'open';
  const hasConversation = entries.length > 0;
  const activePathLabel = c.pathLabels[session.path];

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = scrollBodyRef.current.scrollHeight;
    }
  }, [entries.length, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setWidgetState(hasConversation ? 'minimized' : 'closed');
        setShowEmptyHint(false);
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
    setShowEmptyHint(false);
    window.setTimeout(() => {
      launcherRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const handleClose = () => {
    setWidgetState('closed');
    setDraft('');
    setShowEmptyHint(false);
    window.setTimeout(() => {
      launcherRef.current?.focus({ preventScroll: true });
    }, 0);
  };

  const handleStartOver = () => {
    setSession(createInitialSession());
    setEntries([]);
    setDraft('');
    setShowEmptyHint(false);
    inputRef.current?.focus();
  };

  const pickOption = (option: ChatOption) => {
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const outcome = handleUserSelection(option, session);
    setSession(outcome.session);
    setShowEmptyHint(false);
    setEntries((prev) => [
      ...prev,
      { id: `u-${stamp}`, role: 'user', selectedOption: option },
      { id: `a-${stamp}`, role: 'assistant', reply: outcome.reply },
    ]);
  };

  const submitTyped = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) {
      setShowEmptyHint(true);
      inputRef.current?.focus();
      return;
    }

    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const outcome = handleUserMessage(trimmed, session);
    setSession(outcome.session);
    setShowEmptyHint(false);
    setDraft('');
    setEntries((prev) => [
      ...prev,
      outcome.isSensitive
        ? { id: `u-${stamp}`, role: 'user', isMaskedSensitive: true }
        : { id: `u-${stamp}`, role: 'user', rawText: trimmed },
      { id: `a-${stamp}`, role: 'assistant', reply: outcome.reply },
    ]);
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

                  const reply = entry.reply;
                  if (!reply) return null;
                  const showOptions =
                    index === lastBotIndex && reply.options.length > 0;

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
                placeholder={placeholder}
                aria-label={c.inputAria}
                onChange={(e) => {
                  setDraft(e.target.value);
                  if (showEmptyHint) setShowEmptyHint(false);
                }}
              />
              <button
                type="submit"
                className="btn btn-primary btn-sm ask-send"
              >
                {c.send}
              </button>
            </form>

            {showEmptyHint && (
              <p className="ask-hint" role="alert">
                {c.emptyHint}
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
