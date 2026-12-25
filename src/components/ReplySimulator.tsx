import { useState } from 'react';
import {
  SIMULATOR_SCENARIOS,
  UI_TEXT,
  type Language,
  type SimulatorActionId,
} from '../i18n';
import { AlertIcon, CheckCircleIcon } from './Icons';

interface ReplySimulatorProps {
  lang: Language;
  resetKey: number;
}

const ACTION_ORDER: SimulatorActionId[] = [
  'pay',
  'share_otp',
  'reply',
  'verify_first',
];

export function ReplySimulator({ lang, resetKey }: ReplySimulatorProps) {
  const t = UI_TEXT[lang];
  const [selected, setSelected] = useState<SimulatorActionId | null>(null);
  const [lastResetKey, setLastResetKey] = useState(resetKey);

  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setSelected(null);
  }

  const scenario = selected ? SIMULATOR_SCENARIOS[selected] : null;

  return (
    <section
      className="secondary-section"
      aria-labelledby="simulator-heading"
    >
      <div className="section-head-inline">
        <div>
          <h2 id="simulator-heading">{t.simulatorTitle}</h2>
          <p className="section-lead">{t.simulatorIntro}</p>
        </div>
        <span className="meta-tag">{t.simulatorBadge}</span>
      </div>

      <div
        className="sim-segmented"
        role="group"
        aria-label={t.simulatorTitle}
      >
        {ACTION_ORDER.map((actionId) => {
          const item = SIMULATOR_SCENARIOS[actionId];
          const isActive = selected === actionId;
          return (
            <button
              key={actionId}
              type="button"
              className={`sim-option sim-option-${item.tone} ${isActive ? 'sim-option-active' : ''}`}
              aria-pressed={isActive}
              onClick={() => setSelected(actionId)}
            >
              {item.label[lang]}
            </button>
          );
        })}
      </div>

      {scenario && (
        <div
          className={`sim-result sim-result-${scenario.tone}`}
          role="region"
          aria-live="polite"
        >
          <div className="sim-result-head">
            {scenario.isSaferChoice ? (
              <CheckCircleIcon className="mini-icon" />
            ) : (
              <AlertIcon className="mini-icon" />
            )}
            <strong>{scenario.outcomeTitle[lang]}</strong>
          </div>
          <p className="sim-result-body">{scenario.outcomeText[lang]}</p>
          <p className="sim-result-tip">{scenario.tip[lang]}</p>
        </div>
      )}

      <p className="quiet-footnote">{t.simulatorDisclaimer}</p>
    </section>
  );
}
