import { useState } from 'react';
import {
  CATEGORY_LABELS,
  UI_TEXT,
  type Language,
  type MessageCategory,
  type RiskLevel,
} from '../i18n';
import { HistoryIcon, TrashIcon } from './Icons';

export interface HistoryItem {
  id: string;
  message: string;
  score: number;
  level: RiskLevel;
  category: MessageCategory;
  checkedAt: string;
}

interface HistoryPanelProps {
  items: HistoryItem[];
  lang: Language;
  onSelect: (item: HistoryItem) => void;
  onClear: () => void;
  activeMessage?: string;
  defaultOpen?: boolean;
}

function formatTime(iso: string, lang: Language): string {
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString(lang === 'hi' ? 'hi-IN' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function buildPreview(text: string, maxLength = 84): string {
  const singleLine = text.replace(/\s+/g, ' ').trim();
  return singleLine.length > maxLength
    ? `${singleLine.slice(0, maxLength - 1)}…`
    : singleLine;
}

export function HistoryPanel({
  items,
  lang,
  onSelect,
  onClear,
  activeMessage,
  defaultOpen = false,
}: HistoryPanelProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const t = UI_TEXT[lang];
  const levelShort: Record<RiskLevel, string> = {
    low: t.lowLevelShort,
    medium: t.mediumLevelShort,
    high: t.highLevelShort,
  };

  return (
    <section className="history-section" aria-label={t.historyTitle}>
      <div className="history-bar">
        <button
          type="button"
          className="history-toggle"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          <HistoryIcon className="mini-icon" />
          <span className="history-toggle-label">{t.historyTitle}</span>
          <span className="history-count" aria-label={`${items.length} ${t.historyCountSuffix}`}>
            {items.length}
          </span>
          <span className="history-chevron" aria-hidden="true">
            {isOpen ? '−' : '+'}
          </span>
        </button>

        {isOpen && items.length > 0 && (
          <button
            type="button"
            className="text-action text-action-danger"
            onClick={onClear}
          >
            <TrashIcon className="mini-icon" />
            {t.historyClearBtn}
          </button>
        )}
      </div>

      {isOpen && (
        <div className="history-drawer">
          <p className="history-subtitle">{t.historySubtitle}</p>

          {items.length === 0 ? (
            <p className="history-empty">{t.historyEmpty}</p>
          ) : (
            <ul className="history-list">
              {items.map((item) => {
                const isCurrent =
                  typeof activeMessage === 'string' &&
                  activeMessage === item.message;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`history-row ${isCurrent ? 'history-row-active' : ''}`}
                      onClick={() => onSelect(item)}
                      aria-label={`${t.historyOpenLabel}: ${buildPreview(item.message, 48)} (${levelShort[item.level]}, ${CATEGORY_LABELS[item.category][lang]})`}
                    >
                      <div className="history-row-main">
                        <span className={`risk-dot-label risk-text-${item.level}`}>
                          <span
                            className={`dot dot-${item.level}`}
                            aria-hidden="true"
                          />
                          {levelShort[item.level]} · {item.score}
                        </span>
                        <span className="history-row-text">
                          {buildPreview(item.message)}
                        </span>
                      </div>
                      <div className="history-row-meta">
                        <span>{CATEGORY_LABELS[item.category][lang]}</span>
                        <span className="history-time">
                          {formatTime(item.checkedAt, lang)}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
