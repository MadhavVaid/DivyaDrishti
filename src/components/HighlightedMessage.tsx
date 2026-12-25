import { RULE_TEXT, type Language } from '../i18n';
import type { RiskSignal } from '../scamDetector';

interface HighlightedMessageProps {
  message: string;
  signals: RiskSignal[];
  lang: Language;
}

interface HighlightRange {
  start: number;
  end: number;
  reason: string;
}

function findNonOverlappingRanges(
  message: string,
  signals: RiskSignal[],
  lang: Language,
): HighlightRange[] {
  const lowerMessage = message.toLowerCase();
  const candidates: Array<HighlightRange & { length: number }> = [];

  for (const signal of signals) {
    const reason = RULE_TEXT[signal.id]?.label[lang] ?? signal.label;
    for (const rawPhrase of signal.matches) {
      const phrase = rawPhrase.trim();
      if (!phrase) continue;
      const lowerPhrase = phrase.toLowerCase();
      let searchFrom = 0;

      while (searchFrom < lowerMessage.length) {
        const idx = lowerMessage.indexOf(lowerPhrase, searchFrom);
        if (idx === -1) break;
        candidates.push({
          start: idx,
          end: idx + phrase.length,
          reason,
          length: phrase.length,
        });
        searchFrom = idx + phrase.length;
      }
    }
  }

  // Prefer earlier matches; on ties prefer longer phrases.
  candidates.sort((a, b) => a.start - b.start || b.length - a.length);

  const accepted: HighlightRange[] = [];
  for (const item of candidates) {
    const overlaps = accepted.some(
      (r) => item.start < r.end && item.end > r.start,
    );
    if (!overlaps) {
      accepted.push({ start: item.start, end: item.end, reason: item.reason });
    }
  }

  return accepted;
}

export function HighlightedMessage({
  message,
  signals,
  lang,
}: HighlightedMessageProps) {
  const ranges = findNonOverlappingRanges(message, signals, lang);
  if (ranges.length === 0) {
    return <p className="quoted-message">{message}</p>;
  }

  const nodes: Array<{
    key: string;
    text: string;
    reason?: string;
  }> = [];

  let cursor = 0;
  for (const range of ranges) {
    if (range.start > cursor) {
      nodes.push({
        key: `t-${cursor}`,
        text: message.slice(cursor, range.start),
      });
    }
    nodes.push({
      key: `m-${range.start}`,
      text: message.slice(range.start, range.end),
      reason: range.reason,
    });
    cursor = range.end;
  }

  if (cursor < message.length) {
    nodes.push({
      key: `t-${cursor}`,
      text: message.slice(cursor),
    });
  }

  return (
    <p className="quoted-message">
      {nodes.map((node) =>
        node.reason ? (
          <mark
            key={node.key}
            className="highlight-phrase"
            title={node.reason}
          >
            {node.text}
          </mark>
        ) : (
          <span key={node.key}>{node.text}</span>
        ),
      )}
    </p>
  );
}
