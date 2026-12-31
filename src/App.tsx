import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import {
  CATEGORY_LABELS,
  CHECKLIST_ITEMS,
  LOCALIZED_SAMPLES,
  RULE_TEXT,
  SAFER_COMPARISONS,
  UI_TEXT,
  type Language,
  type RiskLevel,
} from './i18n';
import {
  analyzeMessage,
  validateMessageInput,
  type ScanResult,
} from './scamDetector';
import { AskScamShield } from './components/AskScamShield';
import { HighlightedMessage } from './components/HighlightedMessage';
import { HistoryPanel, type HistoryItem } from './components/HistoryPanel';
import {
  AlertIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClipboardIcon,
  LockIcon,
  MoonIcon,
  RotateIcon,
  ShieldIcon,
  SunIcon,
  TagIcon,
} from './components/Icons';
import { ReplySimulator } from './components/ReplySimulator';
import { RiskGauge } from './components/RiskGauge';
import { ScamPlaybook } from './components/ScamPlaybook';
import { ScamSafetyChat } from './components/ScamSafetyChat';
import { ScreenshotUpload } from './components/ScreenshotUpload';

type Screen = 'home' | 'input' | 'checking' | 'result';
type Theme = 'light' | 'dark';

const CHECKING_DELAY_MS = 720;
const HISTORY_STORAGE_KEY = 'scamshield.history.v1';
const LANG_STORAGE_KEY = 'scamshield.lang.v1';
const THEME_STORAGE_KEY = 'scamshield.theme.v1';
const MAX_HISTORY_ITEMS = 12;

function loadInitialTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors gracefully.
  }
  return 'light';
}

const PREVIEW_SAMPLE =
  LOCALIZED_SAMPLES.find((s) => s.id === 'urgent-account-block') ??
  LOCALIZED_SAMPLES[0];

function formatMatchChip(value: string, maxLength = 56): string {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}…` : value;
}

function loadInitialLang(): Language {
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'hi' ? 'hi' : 'en';
  } catch {
    return 'en';
  }
}

function loadInitialHistory(): HistoryItem[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is HistoryItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as HistoryItem).id === 'string' &&
          typeof (item as HistoryItem).message === 'string' &&
          typeof (item as HistoryItem).score === 'number' &&
          typeof (item as HistoryItem).checkedAt === 'string',
      )
      .slice(0, MAX_HISTORY_ITEMS);
  } catch {
    return [];
  }
}

function saveHistory(items: HistoryItem[]) {
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors gracefully.
  }
}

function StepTrail({ current, lang }: { current: Screen; lang: Language }) {
  const t = UI_TEXT[lang];
  const effectiveCurrent = current === 'checking' ? 'result' : current;
  const steps: Array<{ id: Exclude<Screen, 'checking'>; label: string }> = [
    { id: 'home', label: t.stepNavStart },
    { id: 'input', label: t.stepNavInput },
    {
      id: 'result',
      label: current === 'checking' ? t.stepNavChecking : t.stepNavResult,
    },
  ];
  const activeIndex = steps.findIndex((s) => s.id === effectiveCurrent);

  return (
    <nav
      className="stepper"
      aria-label={lang === 'hi' ? 'प्रगति' : 'Check progress'}
    >
      {steps.map((step, index) => {
        const state =
          index < activeIndex
            ? 'done'
            : index === activeIndex
              ? 'active'
              : 'upcoming';
        return (
          <span
            key={step.id}
            className={`stepper-item stepper-${state}`}
            aria-current={state === 'active' ? 'step' : undefined}
          >
            {index + 1}. {step.label}
            {index < steps.length - 1 && (
              <span className="stepper-sep" aria-hidden="true">
                /
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>(loadInitialTheme);
  const [lang, setLang] = useState<Language>(loadInitialLang);
  const [screen, setScreen] = useState<Screen>('home');
  const [message, setMessage] = useState('');
  const [checkedMessage, setCheckedMessage] = useState('');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [checkCount, setCheckCount] = useState(0);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [history, setHistory] = useState<HistoryItem[]>(loadInitialHistory);
  const [clipboardNote, setClipboardNote] = useState('');
  const [inputFeedback, setInputFeedback] = useState<{
    kind: 'empty' | 'too_short' | 'unusual';
    text: string;
  } | null>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>(
    'idle',
  );
  const [loadedSampleId, setLoadedSampleId] = useState<string | null>(null);
  const [ocrSourceActive, setOcrSourceActive] = useState(false);
  const [ocrResetToken, setOcrResetToken] = useState(0);

  const checkTimerRef = useRef<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const checkingHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const homeHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const hasMountedRef = useRef(false);

  const t = UI_TEXT[lang];
  const previewResult = analyzeMessage(PREVIEW_SAMPLE.text[lang]);

  const getLevelBadge = (level: RiskLevel): string => {
    if (level === 'high') return t.riskHighBadge;
    if (level === 'medium') return t.riskMediumBadge;
    return t.riskLowBadge;
  };

  const getLevelHeadline = (level: RiskLevel): string => {
    if (level === 'high') return t.riskHighHeadline;
    if (level === 'medium') return t.riskMediumHeadline;
    return t.riskLowHeadline;
  };

  const getLevelSummary = (level: RiskLevel): string => {
    if (level === 'high') return t.riskHighSummary;
    if (level === 'medium') return t.riskMediumSummary;
    return t.riskLowSummary;
  };

  const getNextStep = (level: RiskLevel): string => {
    if (level === 'high') return t.nextHigh;
    if (level === 'medium') return t.nextMedium;
    return t.nextLow;
  };

  const getConcernLabel = (severity: RiskLevel): string => {
    const short =
      severity === 'high'
        ? t.highLevelShort
        : severity === 'medium'
          ? t.mediumLevelShort
          : t.lowLevelShort;
    return `${short} ${t.concernSuffix}`;
  };

  const clearPendingCheck = () => {
    if (checkTimerRef.current !== null) {
      window.clearTimeout(checkTimerRef.current);
      checkTimerRef.current = null;
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#141518' : '#F6F3EC');
    }
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors gracefully.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors gracefully.
    }
  }, [lang]);

  useEffect(() => {
    return () => clearPendingCheck();
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    if (screen === 'input') {
      textareaRef.current?.focus({ preventScroll: true });
    } else if (screen === 'checking') {
      checkingHeadingRef.current?.focus({ preventScroll: true });
    } else if (screen === 'result') {
      resultHeadingRef.current?.focus({ preventScroll: true });
    } else if (screen === 'home') {
      homeHeadingRef.current?.focus({ preventScroll: true });
    }
  }, [screen, checkCount]);

  const handleLanguageSwitch = (nextLang: Language) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    // Keep the user's pasted message completely unchanged when switching languages.
    if (inputFeedback) {
      const revalidated = validateMessageInput(message, nextLang);
      if (revalidated.status !== 'ok') {
        setInputFeedback({
          kind: revalidated.status,
          text: revalidated.message,
        });
      }
    }
    if (loadedSampleId && clipboardNote) {
      setClipboardNote(UI_TEXT[nextLang].sampleLoadedNote);
    } else {
      setClipboardNote('');
    }
  };

  const recordHistory = (rawMsg: string, scan: ScanResult) => {
    const newItem: HistoryItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      message: rawMsg,
      score: scan.score,
      level: scan.level,
      category: scan.category,
      checkedAt: new Date().toISOString(),
    };
    setHistory((prev) => {
      const deduped = prev.filter((item) => item.message !== rawMsg);
      const updated = [newItem, ...deduped].slice(0, MAX_HISTORY_ITEMS);
      saveHistory(updated);
      return updated;
    });
  };

  const goHome = () => {
    clearPendingCheck();
    setClipboardNote('');
    setInputFeedback(null);
    setScreen('home');
  };

  const goToInput = (prefill?: string) => {
    clearPendingCheck();
    setClipboardNote('');
    setInputFeedback(null);
    if (typeof prefill === 'string') {
      setMessage(prefill);
      setLoadedSampleId(null);
      setOcrSourceActive(false);
      setOcrResetToken((n) => n + 1);
    }
    setScreen('input');
  };

  const runCheck = (textToCheck: string, skipShortWarning = false) => {
    clearPendingCheck();

    if (!skipShortWarning) {
      const validation = validateMessageInput(textToCheck, lang);
      if (validation.status !== 'ok') {
        setInputFeedback({
          kind: validation.status,
          text: validation.message,
        });
        textareaRef.current?.focus();
        return;
      }
    }

    const trimmed = textToCheck.trim();
    if (!trimmed) {
      setInputFeedback({
        kind: 'empty',
        text: t.emptyError,
      });
      textareaRef.current?.focus();
      return;
    }

    setInputFeedback(null);
    setClipboardNote('');
    setCopyStatus('idle');
    setResult(null);
    setCheckedIds([]);
    setMessage(trimmed);
    setCheckedMessage(trimmed);
    setScreen('checking');

    checkTimerRef.current = window.setTimeout(() => {
      const freshResult = analyzeMessage(trimmed);
      setResult(freshResult);
      recordHistory(trimmed, freshResult);
      setCheckCount((c) => c + 1);
      setScreen('result');
      checkTimerRef.current = null;
    }, CHECKING_DELAY_MS);
  };

  const handleOpenHistoryItem = (item: HistoryItem) => {
    clearPendingCheck();
    const freshResult = analyzeMessage(item.message);
    setInputFeedback(null);
    setClipboardNote('');
    setCopyStatus('idle');
    setLoadedSampleId(null);
    setCheckedIds([]);
    setMessage(item.message);
    setCheckedMessage(item.message);
    setResult(freshResult);
    setCheckCount((c) => c + 1);
    setScreen('result');
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    runCheck(message);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      runCheck(message);
    }
  };

  const handleCheckAnother = () => {
    clearPendingCheck();
    setMessage('');
    setCheckedMessage('');
    setResult(null);
    setCheckedIds([]);
    setClipboardNote('');
    setInputFeedback(null);
    setLoadedSampleId(null);
    setOcrSourceActive(false);
    setOcrResetToken((n) => n + 1);
    setCopyStatus('idle');
    setScreen('input');
  };

  const handleEditMessage = () => {
    clearPendingCheck();
    setClipboardNote('');
    setInputFeedback(null);
    setScreen('input');
  };

  const handleCancelChecking = () => {
    clearPendingCheck();
    setScreen('input');
  };

  const handleLoadSample = (sampleId: string, sampleText: string) => {
    clearPendingCheck();
    setMessage(sampleText);
    setLoadedSampleId(sampleId);
    setOcrSourceActive(false);
    setOcrResetToken((n) => n + 1);
    setClipboardNote(t.sampleLoadedNote);
    setInputFeedback(null);
    textareaRef.current?.focus();
    textareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleToggleChecklistItem = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handlePaste = async () => {
    setClipboardNote('');
    setInputFeedback(null);
    try {
      if (!navigator.clipboard?.readText) {
        setClipboardNote(t.clipboardUnavailable);
        textareaRef.current?.focus();
        return;
      }
      const text = await navigator.clipboard.readText();
      if (!text.trim()) {
        setClipboardNote(t.clipboardEmpty);
        textareaRef.current?.focus();
        return;
      }
      setMessage(text);
      setLoadedSampleId(null);
      textareaRef.current?.focus();
    } catch {
      setClipboardNote(t.clipboardError);
      textareaRef.current?.focus();
    }
  };

  const handleCopySummary = async () => {
    if (!result) return;
    const reasons =
      result.signals.length > 0
        ? result.signals
            .map((s) => `- ${RULE_TEXT[s.id]?.label[lang] ?? s.label}`)
            .join('\n')
        : `- ${t.riskLowHeadline}`;
    const summaryText = `ScamShield: ${getLevelBadge(result.level)} (${result.score}/100) · ${CATEGORY_LABELS[result.category][lang]}\n${getLevelHeadline(result.level)}\n\n${t.reasonsTitle}:\n${reasons}\n\n${t.nextStepLabel}:\n${getNextStep(result.level)}\n\n(${t.disclaimer})`;
    try {
      if (!navigator.clipboard?.writeText) {
        setCopyStatus('error');
        return;
      }
      await navigator.clipboard.writeText(summaryText);
      setCopyStatus('copied');
      window.setTimeout(() => setCopyStatus('idle'), 2600);
    } catch {
      setCopyStatus('error');
      window.setTimeout(() => setCopyStatus('idle'), 3500);
    }
  };

  const handleSampleReport = () => {
    runCheck(PREVIEW_SAMPLE.text[lang], true);
  };

  const describedByIds = [
    'editor-hint',
    inputFeedback ? 'input-feedback-msg' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const comparison = result ? SAFER_COMPARISONS[result.category] : null;

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {t.skipToContent}
      </a>

      <header className="topbar">
        <div className="container topbar-inner">
          <button
            type="button"
            className="brand-button"
            onClick={goHome}
            aria-label="DivyaDrishti home"
          >
            <span className="brand-logo-frame">
              <img
                src="/divyadrishti-logo.png"
                alt=""
                width={342}
                height={414}
                className="brand-logo-img"
              />
            </span>
            <span className="brand-copy">
              <span className="brand-name">DivyaDrishti</span>
              <span className="brand-tagline">SEE THE SIGNS. STAY SAFE.</span>
            </span>
          </button>

          <div className="topbar-actions">
            <div
              className="lang-switch"
              role="group"
              aria-label={lang === 'hi' ? 'भाषा चुनें' : 'Select language'}
            >
              <button
                type="button"
                className={`lang-btn ${lang === 'en' ? 'lang-btn-active' : ''}`}
                aria-pressed={lang === 'en'}
                onClick={() => handleLanguageSwitch('en')}
              >
                EN
              </button>
              <button
                type="button"
                className={`lang-btn ${lang === 'hi' ? 'lang-btn-active' : ''}`}
                aria-pressed={lang === 'hi'}
                onClick={() => handleLanguageSwitch('hi')}
              >
                हिंदी
              </button>
            </div>

            <button
              type="button"
              className="theme-toggle"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={
                theme === 'dark'
                  ? lang === 'hi'
                    ? 'लाइट मोड चालू करें'
                    : 'Switch to light mode'
                  : lang === 'hi'
                    ? 'डार्क मोड चालू करें'
                    : 'Switch to dark mode'
              }
              title={
                theme === 'dark'
                  ? lang === 'hi'
                    ? 'लाइट मोड'
                    : 'Light mode'
                  : lang === 'hi'
                    ? 'डार्क मोड'
                    : 'Dark mode'
              }
            >
              {theme === 'dark' ? (
                <SunIcon className="mini-icon" />
              ) : (
                <MoonIcon className="mini-icon" />
              )}
            </button>

            {screen !== 'input' && screen !== 'checking' && (
              <button
                type="button"
                className="topbar-link"
                onClick={() => goToInput(screen === 'result' ? '' : undefined)}
              >
                {t.checkMessageBtn}
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content" tabIndex={-1}>
        <div className="container">
          {screen === 'home' && (
            <div className="view-fade">
              <section className="home-hero">
                <div>
                  <span className="home-eyebrow">
                    <LockIcon className="mini-icon" />
                    {t.onDeviceBadge}
                  </span>
                  <h1 ref={homeHeadingRef} tabIndex={-1} className="focus-heading">
                    {t.heroHeading}
                  </h1>
                  <p className="home-subtitle">{t.heroSubtitle}</p>
                  <p className="home-subtitle home-subtitle-secondary">
                    {t.heroSubtitle2}
                  </p>

                  <div className="home-actions">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={() => goToInput('')}
                    >
                      {t.heroPrimaryCta}
                      <ArrowRightIcon className="btn-icon" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-quiet btn-lg"
                      onClick={handleSampleReport}
                    >
                      {t.heroSecondaryCta}
                    </button>
                  </div>

                  <p className="home-note">{t.heroReassurance}</p>
                </div>

                <aside className="specimen" aria-label={t.previewLabel}>
                  <div className="specimen-bar">
                    <span>{t.previewLabel}</span>
                    <span>{CATEGORY_LABELS[previewResult.category][lang]}</span>
                  </div>
                  <div className="specimen-body">
                    <div className="specimen-score-row">
                      <RiskGauge
                        score={previewResult.score}
                        level={previewResult.level}
                        size="sm"
                      />
                      <div className="specimen-meta">
                        <span className="status-badge status-high">
                          {t.riskHighBadge}
                        </span>
                        <span>
                          {previewResult.signals.length} {t.previewSignsSuffix}
                        </span>
                      </div>
                    </div>

                    <div className="specimen-quote">
                      <HighlightedMessage
                        message={PREVIEW_SAMPLE.text[lang]}
                        signals={previewResult.signals}
                        lang={lang}
                      />
                    </div>

                    <ul className="specimen-reasons">
                      {previewResult.signals.slice(0, 3).map((signal) => (
                        <li key={signal.id}>
                          <span className="dot dot-high" aria-hidden="true" />
                          <span>
                            {RULE_TEXT[signal.id]?.label[lang] ?? signal.label}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </aside>
              </section>

              <section className="home-process" aria-labelledby="how-heading">
                <div className="process-intro">
                  <h2 id="how-heading">{t.howTitle}</h2>
                  <p>{t.howSubtitle}</p>
                </div>

                <div className="process-grid">
                  <article className="process-item">
                    <span className="process-num">01</span>
                    <h3>{t.step1Title}</h3>
                    <p>{t.step1Desc}</p>
                  </article>
                  <article className="process-item">
                    <span className="process-num">02</span>
                    <h3>{t.step2Title}</h3>
                    <p>{t.step2Desc}</p>
                  </article>
                  <article className="process-item">
                    <span className="process-num">03</span>
                    <h3>{t.step3Title}</h3>
                    <p>{t.step3Desc}</p>
                  </article>
                </div>
              </section>

              {history.length > 0 && (
                <div className="home-secondary-wrap">
                  <HistoryPanel
                    items={history.slice(0, 5)}
                    lang={lang}
                    onSelect={handleOpenHistoryItem}
                    onClear={handleClearHistory}
                  />
                </div>
              )}

              <aside className="track-line" aria-label={t.trackBadge}>
                <span className="track-label">{t.trackBadge}</span>
                <p>{t.trackHomeText}</p>
              </aside>
            </div>
          )}

          {screen === 'input' && (
            <div className="view-fade narrow-stage">
              <div className="stage-nav">
                <button type="button" className="back-link" onClick={goHome}>
                  <ArrowLeftIcon className="mini-icon" />
                  {t.backHome}
                </button>
                <StepTrail current="input" lang={lang} />
              </div>

              <section className="sheet" aria-labelledby="input-title">
                <div className="sheet-head">
                  <h1 id="input-title">{t.inputTitle}</h1>
                  <p id="editor-hint">{t.inputSubtitle}</p>
                </div>

                <form onSubmit={handleSubmit} noValidate>
                  <div className="editor-header">
                    <label htmlFor="payment-message" className="editor-label">
                      {t.editorLabel}
                    </label>
                    <button
                      type="button"
                      className="text-action"
                      onClick={handlePaste}
                    >
                      <ClipboardIcon className="mini-icon" />
                      {t.pasteBtn}
                    </button>
                  </div>

                  <textarea
                    ref={textareaRef}
                    id="payment-message"
                    className={`message-textarea ${inputFeedback ? 'message-textarea-warn' : ''}`}
                    rows={7}
                    placeholder={t.placeholder}
                    value={message}
                    aria-invalid={inputFeedback ? 'true' : 'false'}
                    aria-describedby={describedByIds}
                    onKeyDown={handleTextareaKeyDown}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (loadedSampleId) setLoadedSampleId(null);
                      if (clipboardNote) setClipboardNote('');
                      if (inputFeedback) setInputFeedback(null);
                    }}
                  />

                  <div className="editor-meta">
                    <span>
                      {message.length.toLocaleString()}{' '}
                      {message.length === 1 ? t.charSingular : t.charPlural}
                      <span className="kbd-hint">{t.kbdHint}</span>
                    </span>
                    {clipboardNote ? (
                      <span className="meta-note" role="status">
                        {clipboardNote}
                      </span>
                    ) : (
                      <span className="meta-safe">
                        <LockIcon className="mini-icon" />
                        {t.staysOnDevice}
                      </span>
                    )}
                  </div>

                  {inputFeedback && (
                    <div
                      id="input-feedback-msg"
                      className="input-feedback"
                      role="alert"
                    >
                      <div className="input-feedback-body">
                        <AlertIcon className="mini-icon" />
                        <span>{inputFeedback.text}</span>
                      </div>
                      {(inputFeedback.kind === 'too_short' ||
                        inputFeedback.kind === 'unusual') && (
                        <button
                          type="button"
                          className="text-action"
                          onClick={() => runCheck(message, true)}
                        >
                          {t.checkAnywayBtn}
                        </button>
                      )}
                    </div>
                  )}

                  <ScreenshotUpload
                    lang={lang}
                    resetToken={ocrResetToken}
                    onTextExtracted={(extracted) => {
                      setMessage(extracted);
                      setLoadedSampleId(null);
                      setClipboardNote('');
                      setInputFeedback(null);
                      setOcrSourceActive(true);
                      textareaRef.current?.focus();
                    }}
                    onCleared={() => {
                      setOcrSourceActive(false);
                    }}
                  />

                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary btn-lg">
                      {ocrSourceActive ? t.checkThisTextBtn : t.checkMessageBtn}
                      <ArrowRightIcon className="btn-icon" />
                    </button>
                    <button
                      type="button"
                      className="btn btn-quiet btn-lg"
                      onClick={() => {
                        setMessage('');
                        setLoadedSampleId(null);
                        setClipboardNote('');
                        setInputFeedback(null);
                        setOcrSourceActive(false);
                        setOcrResetToken((n) => n + 1);
                        textareaRef.current?.focus();
                      }}
                      disabled={!message && !inputFeedback && !ocrSourceActive}
                    >
                      {t.clearTextBtn}
                    </button>
                  </div>
                </form>

                <div className="samples-block">
                  <div className="samples-head">
                    <h2>{t.samplesTitle}</h2>
                    <span>{t.samplesSubtitle}</span>
                  </div>

                  <div className="samples-list">
                    {LOCALIZED_SAMPLES.map((sample) => {
                      const sampleText = sample.text[lang];
                      const sampleLevel = analyzeMessage(sampleText).level;
                      const isLoaded = loadedSampleId === sample.id;
                      const shortLabel =
                        sampleLevel === 'high'
                          ? t.highLevelShort
                          : sampleLevel === 'medium'
                            ? t.mediumLevelShort
                            : t.lowLevelShort;
                      return (
                        <button
                          key={sample.id}
                          type="button"
                          className={`sample-row ${isLoaded ? 'sample-row-active' : ''}`}
                          onClick={() => handleLoadSample(sample.id, sampleText)}
                          aria-pressed={isLoaded}
                          aria-label={`${sample.label[lang]} (${shortLabel})`}
                        >
                          <div className="sample-row-top">
                            <strong>{sample.label[lang]}</strong>
                            <span
                              className={`risk-dot-label risk-text-${sampleLevel}`}
                            >
                              <span
                                className={`dot dot-${sampleLevel}`}
                                aria-hidden="true"
                              />
                              {isLoaded ? t.loadedTag : shortLabel}
                            </span>
                          </div>
                          <p>{sample.preview[lang]}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              <HistoryPanel
                items={history}
                lang={lang}
                onSelect={handleOpenHistoryItem}
                onClear={handleClearHistory}
              />

              <aside className="track-line" aria-label={t.trackBadge}>
                <span className="track-label">{t.trackBadge}</span>
                <p>{t.trackCompactText}</p>
              </aside>
            </div>
          )}

          {screen === 'checking' && (
            <div className="view-fade narrow-stage">
              <div className="stage-nav">
                <span />
                <StepTrail current="checking" lang={lang} />
              </div>

              <section
                className="checking-sheet"
                role="status"
                aria-live="polite"
                aria-busy="true"
              >
                <ShieldIcon className="checking-shield" />
                <h1
                  ref={checkingHeadingRef}
                  tabIndex={-1}
                  className="focus-heading"
                >
                  {t.checkingTitle}
                </h1>
                <p>{t.checkingSubtitle}</p>
                <div className="checking-track" aria-hidden="true">
                  <div className="checking-bar" />
                </div>
                <button
                  type="button"
                  className="btn btn-quiet btn-sm"
                  onClick={handleCancelChecking}
                >
                  {t.cancelBtn}
                </button>
              </section>
            </div>
          )}

          {screen === 'result' && result && (
            <div
              key={checkCount}
              className="view-fade narrow-stage"
              aria-live="polite"
            >
              <div className="stage-nav">
                <button
                  type="button"
                  className="back-link"
                  onClick={handleCheckAnother}
                >
                  <ArrowLeftIcon className="mini-icon" />
                  {t.checkAnotherBtn}
                </button>
                <StepTrail current="result" lang={lang} />
              </div>

              <section
                className={`result-summary-sheet result-summary-${result.level}`}
              >
                <div className="result-top-grid">
                  <div className="result-gauge-col">
                    <RiskGauge score={result.score} level={result.level} />
                    <span className="gauge-caption">{t.riskScoreCaption}</span>
                  </div>

                  <div className="result-copy-col">
                    <div className="result-tags">
                      <span className={`status-badge status-${result.level}`}>
                        {result.level === 'low' ? (
                          <CheckCircleIcon className="mini-icon" />
                        ) : (
                          <AlertIcon className="mini-icon" />
                        )}
                        {getLevelBadge(result.level)}
                      </span>
                      <span className="category-tag">
                        <TagIcon className="mini-icon" />
                        <span className="sr-only">{t.categoryCaption}: </span>
                        {result.isRoutineOtp
                          ? t.otpRoutineBadge
                          : CATEGORY_LABELS[result.category][lang]}
                      </span>
                      <span className="result-count">
                        {result.signals.length === 0
                          ? t.zeroSigns
                          : result.signals.length === 1
                            ? t.oneSign
                            : `${result.signals.length} ${t.manySigns}`}
                      </span>
                    </div>

                    <h1
                      ref={resultHeadingRef}
                      tabIndex={-1}
                      className="focus-heading"
                    >
                      {getLevelHeadline(result.level)}
                    </h1>
                    <p className="result-summary-text">
                      {result.isRoutineOtp
                        ? t.otpRoutineSummary
                        : getLevelSummary(result.level)}
                    </p>
                    {result.isRoutineOtp && (
                      <p className="otp-routine-note">
                        {t.otpUnexpectedAdvice}
                      </p>
                    )}
                    {result.isShortInput && (
                      <p className="short-note">{t.shortNote}</p>
                    )}
                  </div>
                </div>

                <div className="next-step-band">
                  <span className="next-step-eyebrow">{t.nextStepLabel}</span>
                  <p>{getNextStep(result.level)}</p>
                  <p className="result-disclaimer">{t.disclaimer}</p>
                </div>
              </section>

              <section
                className="report-section"
                aria-labelledby="reasons-heading"
              >
                <div className="section-head-inline">
                  <h2 id="reasons-heading">
                    {result.signals.length > 0
                      ? t.reasonsTitle
                      : t.whatWeCheckedTitle}
                  </h2>
                  {result.signals.length > 0 && (
                    <span className="section-caption">{t.reasonsCaption}</span>
                  )}
                </div>

                {result.signals.length > 0 ? (
                  <ul className="reasons-list">
                    {result.signals.map((signal) => {
                      const localized = RULE_TEXT[signal.id];
                      return (
                        <li key={signal.id} className="reason-row">
                          <div className="reason-row-top">
                            <h3>{localized?.label[lang] ?? signal.label}</h3>
                            <span
                              className={`concern-pill concern-${signal.severity}`}
                            >
                              {getConcernLabel(signal.severity)}
                            </span>
                          </div>
                          <p>
                            {localized?.explanation[lang] ?? signal.explanation}
                          </p>
                          <div className="reason-chips">
                            <span>{t.spottedLabel}</span>
                            {signal.matches.map((match) => (
                              <code key={match} title={match}>
                                {formatMatchChip(match)}
                              </code>
                            ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <>
                    <p className="section-lead">{t.allClearIntro}</p>
                    <ul className="checked-grid">
                      {t.checkedItems.map((item) => (
                        <li key={item}>
                          <CheckCircleIcon className="mini-icon" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </section>

              <section
                className="report-section"
                aria-labelledby="message-heading"
              >
                <div className="section-head-inline">
                  <h2 id="message-heading">{t.highlightedTitle}</h2>
                  <span className="section-caption">
                    {t.highlightedCaption}
                  </span>
                </div>
                <div className="quoted-box">
                  <HighlightedMessage
                    message={checkedMessage}
                    signals={result.signals}
                    lang={lang}
                  />
                </div>
              </section>

              <ScamPlaybook result={result} lang={lang} />

              <div className="compact-tools-grid">
                <section
                  className="compact-panel"
                  aria-labelledby="checklist-heading"
                >
                  <h2 id="checklist-heading">{t.checklistTitle}</h2>
                  <p className="compact-panel-sub">{t.checklistSubtitle}</p>
                  <ul className="checklist-items">
                    {result.checklistIds.map((id) => {
                      const item = CHECKLIST_ITEMS[id];
                      if (!item) return null;
                      const isChecked = checkedIds.includes(id);
                      return (
                        <li key={id}>
                          <label
                            className={`check-row ${isChecked ? 'check-row-done' : ''}`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleChecklistItem(id)}
                            />
                            <span>{item.text[lang]}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                {comparison && (
                  <section
                    className="compact-panel"
                    aria-labelledby="comparison-heading"
                  >
                    <div className="section-head-inline">
                      <h2 id="comparison-heading">{t.comparisonTitle}</h2>
                      <span className="meta-tag">{t.comparisonBadge}</span>
                    </div>
                    <div className="compare-stack">
                      {comparison.riskyExample[lang] && (
                        <div className="compare-item compare-item-risky">
                          <span className="compare-item-label">
                            {t.comparisonRiskyLabel}
                          </span>
                          <p>{comparison.riskyExample[lang]}</p>
                        </div>
                      )}
                      <div className="compare-item compare-item-safe">
                        <span className="compare-item-label">
                          {t.comparisonSaferSenderLabel}
                        </span>
                        <p>{comparison.saferSenderExample[lang]}</p>
                      </div>
                      <div className="compare-item">
                        <span className="compare-item-label">
                          {t.comparisonSaferReplyLabel}
                        </span>
                        <p>{comparison.saferReplyExample[lang]}</p>
                      </div>
                    </div>
                  </section>
                )}
              </div>

              <ReplySimulator lang={lang} resetKey={checkCount} />

              <AskScamShield
                result={result}
                lang={lang}
                resetKey={checkCount}
              />

              <div className="result-actions">
                <button
                  type="button"
                  className="btn btn-primary btn-lg"
                  onClick={handleCheckAnother}
                >
                  <RotateIcon className="btn-icon" />
                  {t.checkAnotherBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-lg"
                  onClick={handleEditMessage}
                >
                  {t.editMessageBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-quiet btn-lg"
                  onClick={handleCopySummary}
                >
                  <ClipboardIcon className="btn-icon" />
                  <span role="status" aria-live="polite">
                    {copyStatus === 'copied'
                      ? t.copiedBtn
                      : copyStatus === 'error'
                        ? t.copyErrorBtn
                        : t.copySummaryBtn}
                  </span>
                </button>
              </div>
              {copyStatus === 'error' && (
                <p className="copy-fallback-note" role="status">
                  {t.copyFallbackNote}
                </p>
              )}

              {history.length > 1 && (
                <HistoryPanel
                  items={history}
                  lang={lang}
                  onSelect={handleOpenHistoryItem}
                  onClear={handleClearHistory}
                  activeMessage={checkedMessage}
                />
              )}
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span className="footer-brand">{t.footerTitle}</span>
          <p>{t.footerText}</p>
        </div>
      </footer>

      <ScamSafetyChat lang={lang} />
    </div>
  );
}

export default App;
