import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  buildChatAnswer,
  CHAT_UI_TEXT,
  detectChatIntent,
  SUGGESTED_QUESTIONS,
  type ChatIntent,
  type SuggestedQuestion,
} from '../askScamShield';
import type { Language } from '../i18n';
import type { ScanResult } from '../scamDetector';
import { MessageSquareIcon, TrashIcon } from './Icons';

interface AskScamShieldProps {
  result: ScanResult;
  lang: Language;
  resetKey: number;
}

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  /** Raw text typed by the user (kept unchanged across language switches). */
  rawText?: string;
  /** Suggested question ID so it re-renders cleanly on language switch. */
  suggestedId?: SuggestedQuestion['id'];
  /** Assistant intent so the response re-renders cleanly on language switch. */
  intent?: ChatIntent;
}

export function AskScamShield({
  result,
  lang,
  resetKey,
}: AskScamShieldProps) {
  const c = CHAT_UI_TEXT[lang];
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState('');
  const [inputHint, setInputHint] = useState(false);
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  const logRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setEntries([]);
    setDraft('');
    setInputHint(false);
  }

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [entries.length]);

  const askQuestion = (
    text: string,
    suggestedId?: SuggestedQuestion['id'],
  ) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setInputHint(true);
      inputRef.current?.focus();
      return;
    }

    const intent = suggestedId ?? detectChatIntent(trimmed);
    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    // Do not echo sensitive-looking codes back into the transcript.
    const safeUserEntry: ChatEntry =
      intent === 'sensitive_input'
        ? {
            id: `u-${stamp}`,
            role: 'user',
            rawText:
              lang === 'hi'
                ? '[संवेदनशील जानकारी छिपाई गई]'
                : '[Sensitive details hidden]',
          }
        : suggestedId
          ? { id: `u-${stamp}`, role: 'user', suggestedId }
          : { id: `u-${stamp}`, role: 'user', rawText: trimmed };

    const assistantEntry: ChatEntry = {
      id: `a-${stamp}`,
      role: 'assistant',
      intent,
    };

    setInputHint(false);
    setEntries((prev) => [...prev, safeUserEntry, assistantEntry]);
    if (!suggestedId) setDraft('');
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    askQuestion(draft);
  };

  const renderEntryText = (entry: ChatEntry): string => {
    if (entry.role === 'assistant' && entry.intent) {
      return buildChatAnswer(entry.intent, result, lang);
    }
    if (entry.suggestedId) {
      const match = SUGGESTED_QUESTIONS.find((q) => q.id === entry.suggestedId);
      return match ? match.text[lang] : '';
    }
    return entry.rawText ?? '';
  };

  return (
    <section
      className="secondary-section ask-section"
      aria-labelledby="ask-heading"
    >
      <div className="section-head-inline">
        <div>
          <h2 id="ask-heading" className="ask-heading">
            <MessageSquareIcon className="mini-icon" />
            {c.title}
          </h2>
          <p className="section-lead">{c.intro}</p>
        </div>
        <div className="ask-head-right">
          <span className="meta-tag">{c.badge}</span>
          {entries.length > 0 && (
            <button
              type="button"
              className="text-action"
              onClick={() => {
                setEntries([]);
                setInputHint(false);
                inputRef.current?.focus();
              }}
            >
              <TrashIcon className="mini-icon" />
              {c.clearBtn}
            </button>
          )}
        </div>
      </div>

      <div className="ask-box">
        <div
          className="ask-suggestions"
          role="group"
          aria-label={c.title}
        >
          {SUGGESTED_QUESTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              className="ask-chip"
              onClick={() => askQuestion(item.text[lang], item.id)}
            >
              {item.text[lang]}
            </button>
          ))}
        </div>

        {entries.length > 0 && (
          <div
            ref={logRef}
            className="ask-log"
            role="log"
            aria-live="polite"
            aria-label={c.logAria}
          >
            {entries.map((entry) => (
              <div
                key={entry.id}
                className={`ask-msg ask-msg-${entry.role}`}
              >
                <span className="ask-msg-sender">
                  {entry.role === 'user' ? c.youLabel : c.assistantLabel}
                </span>
                <p>{renderEntryText(entry)}</p>
              </div>
            ))}
          </div>
        )}

        <form className="ask-form" onSubmit={handleSubmit} noValidate>
          <input
            ref={inputRef}
            type="text"
            className="ask-input"
            value={draft}
            placeholder={c.placeholder}
            aria-label={c.inputAria}
            onChange={(e) => {
              setDraft(e.target.value);
              if (inputHint) setInputHint(false);
            }}
          />
          <button type="submit" className="btn btn-secondary btn-sm ask-send">
            {c.sendBtn}
          </button>
        </form>

        {inputHint && (
          <p className="ask-hint" role="alert">
            {c.emptyPrompt}
          </p>
        )}
      </div>

      <p className="quiet-footnote">{c.footnote}</p>
    </section>
  );
}
