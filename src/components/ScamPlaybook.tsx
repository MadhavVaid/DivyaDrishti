import { type Language } from '../i18n';
import type { RiskSignal, ScanResult } from '../scamDetector';

interface ScamPlaybookProps {
  result: ScanResult;
  lang: Language;
}

type StageId = 'hook' | 'pressure' | 'action' | 'pause';

interface PlaybookStage {
  id: StageId;
  label: string;
  tag: string;
  description: string;
  phrases: string[];
}

const HOOK_IDS = new Set([
  'impersonation-claim',
  'prize-refund-parcel-claim',
  'account-blocking-claim',
  'unofficial-contact',
]);

const PRESSURE_IDS = new Set(['urgency-or-threat', 'secrecy']);

const ACTION_IDS = new Set([
  'otp-request',
  'sensitive-info',
  'unexpected-payment',
  'unfamiliar-upi-or-account',
  'hard-to-reverse-payment',
  'suspicious-link',
  'generic-link',
  'app-install',
]);

const WEAK_ONLY_IDS = new Set(['impersonation-claim', 'generic-link']);

const COPY = {
  en: {
    title: 'Scam Playbook',
    subtitle: 'How this message may be influencing you',
    badge: 'Possible tactics',
    tacticTag: 'Possible tactic',
    pauseTag: 'Safer pause',
    empty:
      'No clear sequence to show — there are not enough warning signals in this message to map a possible influence pattern.',
    footnote:
      'Mapped strictly from the local warning signals found above. This highlights possible tactics only and does not prove the message is a scam.',
    hook: {
      label: 'Hook',
      desc: 'Starts with an attention-grabbing claim, service mention, or unexpected benefit.',
    },
    pressure: {
      label: 'Pressure',
      desc: 'Uses urgency, fear of loss, or secrecy to push for a quick reaction.',
    },
    action: {
      label: 'Requested action',
      desc: 'Points toward an action such as clicking a link, paying, or sharing a code or details.',
    },
    pause: {
      label: 'Safer pause',
      descOtp:
        'Stop before sharing any code. Verify through your official app or a helpline printed on your card.',
      descLink:
        'Do not tap the link here. Open the official app or website directly to check if anything is pending.',
      descPay:
        'Pause before sending money or entering a PIN. Confirm the request via a trusted, saved phone number.',
      descDefault:
        'Take a moment before replying. Confirm the alert independently through an official channel you trust.',
    },
    phrasesLabel: 'Matched phrases:',
  },
  hi: {
    title: 'स्कैम प्लेबुक',
    subtitle: 'यह मैसेज आपको किस तरह प्रभावित करने की कोशिश कर सकता है',
    badge: 'संभावित तरीके',
    tacticTag: 'संभावित तरीका',
    pauseTag: 'सुरक्षित विराम',
    empty:
      'दिखाने के लिए कोई स्पष्ट क्रम नहीं है — इस मैसेज में संभावित प्रभाव पैटर्न बनाने के लिए पर्याप्त चेतावनी संकेत नहीं मिले।',
    footnote:
      'यह केवल ऊपर मिले स्थानीय चेतावनी संकेतों पर आधारित है। यह संभावित तरीके दिखाता है, यह साबित नहीं करता कि मैसेज निश्चित रूप से ठगी है।',
    hook: {
      label: 'ध्यान खींचना (Hook)',
      desc: 'किसी सेवा के नाम, अचानक लाभ या खाते से जुड़े दावे से ध्यान खींचता है।',
    },
    pressure: {
      label: 'दबाव (Pressure)',
      desc: 'जल्दी प्रतिक्रिया करवाने के लिए जल्दबाजी, नुकसान का डर या गोपनीयता का उपयोग करता है।',
    },
    action: {
      label: 'मांगी गई कार्रवाई',
      desc: 'लिंक खोलने, भुगतान करने या कोड/जानकारी साझा करने की ओर इशारा करता है।',
    },
    pause: {
      label: 'सुरक्षित विराम',
      descOtp:
        'कोई भी कोड साझा करने से पहले रुकें। सीधे आधिकारिक ऐप या कार्ड के पीछे छपे हेल्पलाइन नंबर से पुष्टि करें।',
      descLink:
        'इस मैसेज का लिंक न खोलें। सीधे आधिकारिक ऐप या वेबसाइट खोलकर जांचें कि कोई काम लंबित है या नहीं।',
      descPay:
        'पैसे भेजने या PIN डालने से पहले रुकें। किसी भरोसेमंद, सहेजे हुए नंबर पर कॉल करके अनुरोध की पुष्टि करें।',
      descDefault:
        'जवाब देने से पहले एक पल रुकें। किसी भरोसेमंद आधिकारिक माध्यम से अलग से पुष्टि कर लें।',
    },
    phrasesLabel: 'मिले वाक्यांश:',
  },
} as const;

function collectPhrases(signals: RiskSignal[], idSet: Set<string>): string[] {
  const unique = new Set<string>();
  for (const signal of signals) {
    if (!idSet.has(signal.id)) continue;
    for (const phrase of signal.matches) {
      const cleaned = phrase.trim();
      if (cleaned) unique.add(cleaned);
    }
  }
  return Array.from(unique).slice(0, 4);
}

function formatChip(value: string, max = 44): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

function pickPauseDescription(
  signals: RiskSignal[],
  lang: Language,
): string {
  const p = COPY[lang].pause;
  const ids = new Set(signals.map((s) => s.id));
  if (ids.has('otp-request') || ids.has('sensitive-info')) return p.descOtp;
  if (ids.has('suspicious-link') || ids.has('generic-link') || ids.has('app-install')) {
    return p.descLink;
  }
  if (
    ids.has('unexpected-payment') ||
    ids.has('unfamiliar-upi-or-account') ||
    ids.has('hard-to-reverse-payment')
  ) {
    return p.descPay;
  }
  return p.descDefault;
}

export function ScamPlaybook({ result, lang }: ScamPlaybookProps) {
  const c = COPY[lang];
  const { signals } = result;

  const hasEnoughEvidence =
    signals.length > 0 &&
    !(signals.length === 1 && WEAK_ONLY_IDS.has(signals[0].id));

  const stages: PlaybookStage[] = [];

  if (hasEnoughEvidence) {
    const hookPhrases = collectPhrases(signals, HOOK_IDS);
    const pressurePhrases = collectPhrases(signals, PRESSURE_IDS);
    const actionPhrases = collectPhrases(signals, ACTION_IDS);

    if (hookPhrases.length > 0) {
      stages.push({
        id: 'hook',
        label: c.hook.label,
        tag: c.tacticTag,
        description: c.hook.desc,
        phrases: hookPhrases,
      });
    }
    if (pressurePhrases.length > 0) {
      stages.push({
        id: 'pressure',
        label: c.pressure.label,
        tag: c.tacticTag,
        description: c.pressure.desc,
        phrases: pressurePhrases,
      });
    }
    if (actionPhrases.length > 0) {
      stages.push({
        id: 'action',
        label: c.action.label,
        tag: c.tacticTag,
        description: c.action.desc,
        phrases: actionPhrases,
      });
    }

    if (stages.length > 0) {
      stages.push({
        id: 'pause',
        label: c.pause.label,
        tag: c.pauseTag,
        description: pickPauseDescription(signals, lang),
        phrases: [],
      });
    }
  }

  return (
    <section
      className="report-section playbook-section"
      aria-labelledby="playbook-heading"
    >
      <div className="section-head-inline">
        <div>
          <h2 id="playbook-heading">{c.title}</h2>
          <p className="section-lead">{c.subtitle}</p>
        </div>
        <span className="meta-tag">{c.badge}</span>
      </div>

      {stages.length === 0 ? (
        <p className="playbook-empty">{c.empty}</p>
      ) : (
        <>
          <ol
            className="playbook-rail"
            style={{
              gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))`,
            }}
          >
            {stages.map((stage, idx) => (
              <li
                key={stage.id}
                className={`playbook-step playbook-step-${stage.id}`}
              >
                <div className="playbook-step-head">
                  <span className="playbook-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <span className="playbook-step-tag">{stage.tag}</span>
                </div>
                <h3 className="playbook-step-title">{stage.label}</h3>
                <p className="playbook-step-desc">{stage.description}</p>
                {stage.phrases.length > 0 && (
                  <div className="playbook-phrases">
                    <span className="sr-only">{c.phrasesLabel}</span>
                    {stage.phrases.map((phrase) => (
                      <mark
                        key={phrase}
                        className="playbook-phrase"
                        title={phrase}
                      >
                        {formatChip(phrase)}
                      </mark>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ol>
          <p className="quiet-footnote">{c.footnote}</p>
        </>
      )}
    </section>
  );
}
