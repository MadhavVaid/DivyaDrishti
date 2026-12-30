/**
 * Local, rule-based scam risk analyser for DivyaDrishti (English + Hindi/Hinglish).
 *
 * Context-aware OTP handling:
 *   - Mentioning "OTP" or "do not share your OTP" alone does NOT raise risk.
 *   - Routine OTP notifications without other red flags stay Low risk.
 *   - Requests to share, send, reply with, or enter an OTP are strong warnings.
 *   - High risk requires multiple warning signs or a dangerous request paired
 *     with another clear risk indicator — never one isolated keyword.
 *
 * Note for Devanagari regex matching: JavaScript `\b` does NOT work reliably
 * with Hindi/Devanagari characters, so Hindi phrases are matched without `\b`.
 */

import {
  CATEGORY_LABELS,
  LOCALIZED_SAMPLES,
  UI_TEXT,
  type Language,
  type MessageCategory,
  type RiskLevel,
} from './i18n.ts';

export type { Language, MessageCategory, RiskLevel };
export type RiskLevelLabel = 'Low' | 'Medium' | 'High';

export interface RiskSignal {
  id: string;
  label: string;
  explanation: string;
  weight: number;
  severity: RiskLevel;
  matches: string[];
}

export interface ScanResult {
  score: number;
  level: RiskLevel;
  levelLabel: RiskLevelLabel;
  category: MessageCategory;
  categoryLabel: string;
  signals: RiskSignal[];
  checklistIds: string[];
  isShortInput: boolean;
  isRoutineOtp: boolean;
  hasReassuringOtpWarning: boolean;
}

export interface InputValidation {
  status: 'ok' | 'empty' | 'too_short' | 'unusual';
  message: string;
}

interface RiskRule {
  id: string;
  label: string;
  explanation: string;
  weight: number;
  severity: RiskLevel;
  pattern: RegExp;
  filterMatch?: (match: string, fullText: string, index: number) => boolean;
}

// ---------- Editable settings ----------

export const INPUT_SETTINGS = {
  minRecommendedLength: 16,
  maxMatchesPerReason: 4,
};

export const RISK_THRESHOLDS = {
  high: 50,
  medium: 22,
};

const COMMON_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'proton.me',
  'protonmail.com',
  'live.com',
  'aol.com',
  'mail.com',
  'me.com',
]);

function isLikelyUpiId(value: string): boolean {
  const parts = value.toLowerCase().split('@');
  if (parts.length !== 2) return false;
  const domain = parts[1];
  if (COMMON_EMAIL_DOMAINS.has(domain)) return false;
  if (/\.(com|org|net|edu|gov|io|co|in|uk|us|example)$/i.test(domain)) {
    return false;
  }
  return true;
}

// ---------- Context detectors (English + Hindi/Hinglish) ----------

const OTP_MENTION_RE =
  /\b(otp|one[- ]time password|one[- ]time code|verification code|login code|security code|o\.?t\.?p)\b|ओटीपी|सत्यापन कोड|वन[- ]?टाइम पासवर्ड|वन[- ]?टाइम कोड/i;

const REASSURING_DO_NOT_SHARE_RE =
  /\b(do not share|don'?t share|never share|do not disclose|don'?t disclose|do not forward|don'?t forward|never tell|do not give|don'?t give|bank never asks|we never ask|valid for \d+|expires? in \d+|share mat kar(?:o|e|en)|mat batana|mat batao|na bataye|na batana|share na kar(?:o|e|en)|kisi ko na bata)\b|साझा न करें|शेयर न करें|किसी को न बताएं|किसी के साथ साझा न करें|किसी के साथ शेयर न करें|किसी को मत बताएं|फॉरवर्ड न करें|कभी नहीं मांगता|बैंक कभी नहीं|के लिए मान्य/i;

const NEGATION_BEFORE_EN_RE =
  /\b(do not|don'?t|never|no one|not|won'?t|will not|does not|doesn'?t|mat|na|nahi)\b[^.!?\n]{0,28}$/i;

const NEGATION_AFTER_HI_RE =
  /^[^.!?\n।]{0,20}(न करें|न बताएं|न भेजें|न दें|मत बताएं|मत दें|मत भेजें|नहीं मांगता|नहीं मांगते|na kar(?:o|e|en)|mat kar(?:o|e|en)|mat batay?e|mat batana|mat batao|na batay?e|na batana|na bhej(?:o|e)|mat bhej(?:o|e))/i;

function isNegatedSecretMention(fullText: string, index: number, matchLen: number): boolean {
  const before = fullText.slice(Math.max(0, index - 42), index);
  const after = fullText.slice(index + matchLen, index + matchLen + 26);

  if (NEGATION_BEFORE_EN_RE.test(before)) return true;
  if (NEGATION_AFTER_HI_RE.test(after)) return true;
  // Also catch Hindi "कृपया इसे साझा न करें" where match itself sits just before "न करें"
  const matchedAndAfter = fullText.slice(index, index + matchLen + 20);
  if (
    /(न करें|न बताएं|न भेजें|न दें|मत दें|मत बताएं|नहीं मांगता|नहीं मांगते|mat bhej|mat bata|na bata|share mat|share na)/i.test(
      matchedAndAfter,
    )
  ) {
    return true;
  }
  return false;
}

// Signals that count as direct dangerous requests (not merely weak mentions).
const STRONG_REQUEST_IDS = new Set([
  'otp-request',
  'sensitive-info',
  'unfamiliar-upi-or-account',
  'unexpected-payment',
  'hard-to-reverse-payment',
  'suspicious-link',
  'app-install',
  'secrecy',
]);

// Signals that are weak/context-only when isolated by themselves.
const WEAK_CONTEXT_ONLY_IDS = new Set([
  'impersonation-claim',
  'generic-link',
]);

// ---------- Editable English + Hindi/Hinglish rules ----------

export const RISK_RULES: RiskRule[] = [
  {
    id: 'otp-request',
    label: 'Asks you to share, send, or enter an OTP or code',
    explanation:
      'Real banks and payment apps warn you not to share OTPs. Asking you to reply with, read out, or enter an OTP is a strong warning sign.',
    weight: 42,
    severity: 'high',
    pattern:
      /\b(?:share|send|reply with|tell|read out|forward|give|enter|provide|submit|confirm|type|dictate)\s+(?:us\s+|me\s+|him\s+|her\s+|the caller\s+)?(?:your\s+|the\s+|this\s+)?(?:otp|one[- ]time (?:password|code)|verification code|login code|security code|o\.?t\.?p)\b|\b(?:otp|one[- ]time (?:password|code)|verification code|o\.?t\.?p)\s+(?:is needed|required|to verify|to cancel|to stop|to unblock|to claim|to receive|for verification|to keep)\b|\b(?:otp|code)\s+(?:bhejo|bhej do|bataye|batao|bata do|bataiye|batana|share kar(?:o|e|en)|dena|de do|enter kar(?:o|e)|daalo|dalo)\b|(?:ओटीपी|otp|कोड|सत्यापन कोड).{0,16}(?:बताएं|भेजें|साझा करें|शेयर करें|दर्ज करें|डालें|दें|बताओ|भेजो|दे दो|चाहिए)|(?:बताएं|भेजें|साझा करें|शेयर करें|दर्ज करें|डालें).{0,16}(?:ओटीपी|otp|सत्यापन कोड)/gi,
    filterMatch: (_match, fullText, index) => {
      return !isNegatedSecretMention(fullText, index, _match.length);
    },
  },
  {
    id: 'app-install',
    label: 'Asks to install a remote-access or unknown app',
    explanation:
      'Apps like AnyDesk, TeamViewer, or unknown APKs can let someone view or control your device and see your OTPs.',
    weight: 30,
    severity: 'high',
    pattern:
      /\b(anydesk|teamviewer|quicksupport|rustdesk|remote[- ]access app|screen[- ]?share app|install (?:this |the )?(?:app|apk|file)|download (?:this |the )?(?:app|apk))\b|रिमोट[- ]एक्सेस ऐप|एनीडेस्क|टीमव्यूअर|स्क्रीन शेयर|ऐप इंस्टॉल करें|ऐप डाउनलोड करें|APK डाउनलोड/gi,
  },
  {
    id: 'sensitive-info',
    label: 'Asks for PINs, passwords, CVV, or account details',
    explanation:
      'Genuine banks and payment apps do not ask you to share secret PINs, passwords, or account details inside a message.',
    weight: 40,
    severity: 'high',
    pattern:
      /\b(upi pin|atm pin|mpin|cvv|cvc|passcode|(?<!one[- ]time )password|login details|card number|card details|bank details|account details|net ?banking|aadhaar|pan number|ssn|pin (?:batao|bhejo|daalo|dalo|bataiye)|password (?:batao|bhejo)|cvv (?:batao|bhejo))\b|यूपीआई पिन|पिन डालें|पिन दर्ज|पासवर्ड|सीवीवी|कार्ड नंबर|बैंक विवरण|खाता विवरण|खाते की जानकारी|आधार नंबर|पैन नंबर|पिन बताएं/gi,
    filterMatch: (match, fullText, index) => {
      return !isNegatedSecretMention(fullText, index, match.length);
    },
  },
  {
    id: 'unfamiliar-upi-or-account',
    label: 'Mentions a UPI ID or asks to pay a specific account',
    explanation:
      'Always confirm an unfamiliar UPI handle or bank account outside the message before sending money.',
    weight: 28,
    severity: 'high',
    pattern:
      /\b[a-z0-9._-]{2,}@[a-z0-9.-]{2,}\b|\b(?:transfer|send|pay)\b.{0,28}\b(?:account|a\/c|acct|upi id|beneficiary|ifsc|iban|routing number)\b|\b(?:a\/c|account)\s*(?:no\.?|number|#)?\s*[:\-]?\s*\d{6,}\b|इस खाते में|यूपीआई आईडी|खाते में भेजें|खाते में ट्रांसफर/gi,
    filterMatch: (match) => {
      if (match.includes('@') && !/\s/.test(match)) {
        return isLikelyUpiId(match);
      }
      return true;
    },
  },
  {
    id: 'unexpected-payment',
    label: 'Requests an unexpected payment or transfer',
    explanation:
      'Be cautious when a message asks you to pay a fee, clear overdue dues, or approve a collect request you did not expect.',
    weight: 24,
    severity: 'medium',
    pattern:
      /\b(pay now|pay immediately|send money|transfer now|approve (the )?(payment )?request|enter (your )?pin to receive|pay .{0,25}(to claim|to receive|to unlock|to release)|processing fee|refund fee|release fee|advance fee|penalty fee|overdue bill|electricity.{0,20}(disconnect|cut)|clear (your )?dues|paise bhejo|rupaye bhejo|paise transfer|fee bharo|fees bharo|bhugtan kar(?:o|e))\b|पैसे भेजें|तुरंत भुगतान|अभी भुगतान|फीस भरें|बकाया चुकाएं|जुर्माना भरें|भुगतान करें|बिजली बिल बकाया/gi,
  },
  {
    id: 'hard-to-reverse-payment',
    label: 'Asks for gift cards, crypto, or wire transfers',
    explanation:
      'These payment methods are very hard to recover if something goes wrong, so scammers ask for them often.',
    weight: 30,
    severity: 'high',
    pattern:
      /\b(gift card|google play card|apple card|steam card|bitcoin|crypto|usdt|wallet address|wire transfer|western union|moneygram)\b|गिफ्ट कार्ड|क्रिप्टो|बिटकॉइन|वायर ट्रांसफर/gi,
  },
  {
    id: 'suspicious-link',
    label: 'Includes a shortened or suspicious link',
    explanation:
      'Short links, raw IP addresses, or links with words like “verify” or “kyc” can hide where a page actually takes you.',
    weight: 28,
    severity: 'high',
    pattern:
      /\b(?:https?:\/\/)?(?:bit\.ly|tinyurl\.com|t\.co|rb\.gy|shorturl\.at|is\.gd|cutt\.ly|ow\.ly)\/\S+|\bhttps?:\/\/\d{1,3}(?:\.\d{1,3}){3}\S*|\bhttps?:\/\/[^\s]*(?:verify|secure|kyc|refund|claim|update|login)[^\s]*|\bhttps?:\/\/[^\s]+\.(?:xyz|top|click|tk|ml|zip|vip)(?:\/\S*)?/gi,
  },
  {
    id: 'generic-link',
    label: 'Includes a link to click',
    explanation:
      'Opening unexpected links from payment messages can be risky. Open the official app or website directly instead.',
    weight: 10,
    severity: 'low',
    pattern: /\bhttps?:\/\/\S+|\bwww\.\S+/gi,
  },
  {
    id: 'urgency-or-threat',
    label: 'Uses urgent pressure or threats',
    explanation:
      'Strong time pressure and threats push people to act fast before checking. Legitimate services give you time to review.',
    weight: 22,
    severity: 'medium',
    pattern:
      /\b(urgent|immediately|right now|act now|within \d+ ?(min|mins|minute|minutes|hr|hrs|hour|hours)|last chance|final warning|expire[sd]? today|legal action|arrest|penalty|disconnect(?:ed)? tonight|today only|turant|abhi ke abhi|jaldi kar(?:o|e)|jaldi bhejo|aakhri mauka|aaj hi|warna band)\b|तुरंत ध्यान दें|तुरंत|अंतिम चेतावनी|कानूनी कार्रवाई|आज ही|अभी करें|वरना.{0,20}बंद|घंटे में|मिनट में|जल्दी करें|तुरंत पाने/gi,
  },
  {
    id: 'account-blocking-claim',
    label: 'Claims your account or KYC will be blocked',
    explanation:
      'Warnings about blocked, frozen, or expired accounts are frequently used to create fear and push you into clicking.',
    weight: 20,
    severity: 'medium',
    pattern:
      /\b(account (will be |has been |is )?(blocked|suspended|deactivated|frozen|locked|closed)|keep (?:your )?(?:bank )?account (?:open|active|safe)|kyc (is )?(expired|pending|incomplete|update)|sim (will be )?(blocked|deactivated)|khata band|account band|band ho jayega|block ho jayega|suspend ho jayega|kyc khatam)\b|खाता बंद|बैंक खाता.{0,18}बंद|खाता ब्लॉक|खाता निलंबित|KYC खत्म|केवाईसी खत्म|केवाईसी अधूरी|सिम बंद|खाता चालू रखने/gi,
  },
  {
    id: 'prize-refund-parcel-claim',
    label: 'Claims a surprise prize, refund, or parcel fee',
    explanation:
      'Unexpected winnings, cashback refunds, tax refunds, or small delivery fees are common hooks in payment scams.',
    weight: 20,
    severity: 'medium',
    pattern:
      /\b(congratulations|you('ve| have)? won|lottery|jackpot|cashback|free gift|claim (your )?(prize|reward|refund|bonus)|tax refund|unclaimed|double your money|redelivery fee|parcel (fee|held|stuck)|customs (fee|charge)|delivery failed|badhai|inaam|lottery jeete)\b|बधाई हो|इनाम|लॉटरी|कैशबैक|रिफंड|पार्सल.{0,20}रुका|डिलीवरी फीस|पार्सल फीस|कस्टम शुल्क|पार्सल वापस|डिलीवरी विफल/gi,
  },
  {
    id: 'secrecy',
    label: 'Asks you to keep the message secret',
    explanation:
      'Being told to hide a payment request from family or friends is a warning sign that someone is trying to isolate you.',
    weight: 26,
    severity: 'high',
    // Explicitly does NOT match reassuring "do not share your OTP/PIN/code with anyone" warnings!
    pattern:
      /\b(keep this (?:a )?secret|do not tell (?:your |anyone about (?:this|the) (?:payment|transfer|call))|don'?t tell (?:your |anyone about (?:this|the) (?:payment|transfer|call))|do not inform (?:your |family|bank|police)|confidentially only|stay on the call)\b|किसी को मत बताना|परिवार को न बताएं|पुलिस को न बताएं|गुप्त रखें|कॉल मत काटना/gi,
  },
  {
    id: 'unofficial-contact',
    label: 'Asks to continue on an unofficial chat or number',
    explanation:
      'Moving a payment chat to personal WhatsApp, Telegram, or an unknown phone number makes verification harder.',
    weight: 16,
    severity: 'medium',
    pattern:
      /\b(whatsapp|telegram|text this number|call this number immediately|dm me on)\b|व्हाट्सएप|टेलीग्राम|इस नंबर पर कॉल करें|इस नंबर पर मैसेज करें/gi,
  },
  {
    id: 'impersonation-claim',
    label: 'Mentions a bank, courier, or official team',
    explanation:
      'Scammers often borrow trusted names like banks, government offices, or delivery firms. Always verify in the official app.',
    weight: 12,
    severity: 'low',
    pattern:
      /\b(bank alert|bank support|bank officer|bank adhikari|bank se bol|customer care|customer support|support team|fraud department|income tax|irs|police|customs|sbi|hdfc|icici|paytm|phonepe|gpay|paypal|zelle|venmo)\b|बैंक सपोर्ट|कस्टमर केयर|सपोर्ट टीम|आयकर|पुलिस|भारतीय बैंक|बैंक अधिकारी/gi,
  },
];

// Export compatibility alias for existing code paths if needed.
export const SAMPLE_MESSAGES = LOCALIZED_SAMPLES.map((s) => ({
  id: s.id,
  label: s.label.en,
  tag: s.tag.en,
  preview: s.preview.en,
  text: s.text.en,
}));

// ---------- Helpers ----------

function extractMatches(text: string, rule: RiskRule): string[] {
  const unique = new Set<string>();
  // Create a fresh global regex so exec indices are exact and never stale.
  const flags = rule.pattern.flags.includes('g')
    ? rule.pattern.flags
    : `${rule.pattern.flags}g`;
  const regex = new RegExp(rule.pattern.source, flags);

  let match: RegExpExecArray | null;
  while ((match = regex.exec(text)) !== null) {
    const cleaned = match[0].trim();
    if (!cleaned) continue;
    if (rule.filterMatch && !rule.filterMatch(cleaned, text, match.index)) {
      continue;
    }
    unique.add(cleaned);
    if (match[0].length === 0) regex.lastIndex++;
  }

  return Array.from(unique).slice(0, INPUT_SETTINGS.maxMatchesPerReason);
}

function findSignals(message: string): RiskSignal[] {
  const matched: RiskSignal[] = [];

  for (const rule of RISK_RULES) {
    const matches = extractMatches(message, rule);
    if (matches.length > 0) {
      matched.push({
        id: rule.id,
        label: rule.label,
        explanation: rule.explanation,
        weight: rule.weight,
        severity: rule.severity,
        matches,
      });
    }
  }

  // Avoid double-counting generic-link when suspicious-link already matched.
  const hasSuspiciousLink = matched.some((s) => s.id === 'suspicious-link');
  return (
    hasSuspiciousLink
      ? matched.filter((s) => s.id !== 'generic-link')
      : matched
  ).sort((a, b) => b.weight - a.weight);
}

const DELIVERY_REGEX =
  /\b(parcel|redelivery|courier|delivery failed|customs)\b|पार्सल|डिलीवरी|कस्टम|कूरियर/i;
const PRIZE_REFUND_REGEX =
  /\b(congratulations|won|lottery|jackpot|cashback|free gift|prize|reward|refund|bonus|unclaimed)\b|बधाई|इनाम|लॉटरी|कैशबैक|रिफंड/i;

function classifyCategory(
  message: string,
  signals: RiskSignal[],
  level: RiskLevel,
): MessageCategory {
  if (signals.length === 0) return 'general_payment';
  const ids = new Set(signals.map((s) => s.id));

  if (ids.has('account-blocking-claim')) return 'account_warning';
  if (ids.has('prize-refund-parcel-claim')) {
    if (DELIVERY_REGEX.test(message)) return 'delivery_fee';
    if (PRIZE_REFUND_REGEX.test(message)) return 'prize_refund';
  }
  if (
    ids.has('impersonation-claim') ||
    ids.has('unofficial-contact') ||
    ids.has('app-install') ||
    ((ids.has('otp-request') || ids.has('sensitive-info')) && level !== 'low')
  ) {
    return 'impersonation';
  }
  if (
    ids.has('unexpected-payment') ||
    ids.has('unfamiliar-upi-or-account') ||
    ids.has('hard-to-reverse-payment')
  ) {
    return 'payment_request';
  }
  return level === 'low' ? 'general_payment' : 'payment_request';
}

function buildChecklistIds(
  signals: RiskSignal[],
  level: RiskLevel,
  isRoutineOtp: boolean,
): string[] {
  const ids = new Set(signals.map((s) => s.id));
  const list: string[] = [];

  if (isRoutineOtp || ids.has('otp-request') || ids.has('sensitive-info')) {
    list.push('no_otp_pin');
  }
  if (ids.has('suspicious-link') || ids.has('generic-link')) list.push('no_links');
  if (ids.has('unexpected-payment') || ids.has('prize-refund-parcel-claim')) {
    list.push('no_pay_to_receive');
  }
  if (ids.has('unfamiliar-upi-or-account')) list.push('verify_upi');
  if (ids.has('urgency-or-threat') || ids.has('account-blocking-claim')) {
    list.push('pause_urgency');
  }
  if (ids.has('secrecy')) list.push('no_secret');

  if (level !== 'low') {
    list.push('verify_official');
    if (level === 'high') list.push('block_report');
  } else {
    if (!isRoutineOtp) list.push('confirm_sender');
    list.push('verify_official');
  }

  return Array.from(new Set(list)).slice(0, 5);
}

/** Validates empty, too-short, or unusual input with localized feedback. */
export function validateMessageInput(
  rawMessage: string,
  lang: Language = 'en',
): InputValidation {
  const t = UI_TEXT[lang];
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return { status: 'empty', message: t.emptyError };
  }

  // If the text already triggers a rule or looks like an OTP notice, let it proceed.
  if (findSignals(trimmed).length > 0 || OTP_MENTION_RE.test(trimmed)) {
    return { status: 'ok', message: '' };
  }

  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
  const letterMatches = trimmed.match(/\p{L}/gu) ?? [];
  const digitMatches = trimmed.match(/\p{N}/gu) ?? [];

  if (letterMatches.length === 0 && digitMatches.length === 0) {
    return { status: 'unusual', message: t.symbolsError };
  }

  if (digitMatches.length >= 3 && letterMatches.length < 3) {
    return { status: 'unusual', message: t.numbersError };
  }

  const hasHugeUnbrokenWord = trimmed
    .split(/\s+/)
    .some((word) => word.length > 80);
  if (wordCount === 1 && hasHugeUnbrokenWord) {
    return { status: 'unusual', message: t.unbrokenError };
  }

  if (trimmed.length < INPUT_SETTINGS.minRecommendedLength || wordCount < 3) {
    return { status: 'too_short', message: t.shortError };
  }

  return { status: 'ok', message: '' };
}

/** Analyses pasted message text locally in English and Hindi with context-aware OTP logic. */
export function analyzeMessage(rawMessage: string): ScanResult {
  const message = rawMessage.trim();
  const rawSignals = findSignals(message);
  const mentionsOtp = OTP_MENTION_RE.test(message);
  const hasReassuringOtpWarning =
    mentionsOtp && REASSURING_DO_NOT_SHARE_RE.test(message);

  // Check if any real red flag (beyond a plain bank name mention) is present.
  const substantiveSignals = rawSignals.filter(
    (s) => !WEAK_CONTEXT_ONLY_IDS.has(s.id),
  );
  const hasStrongRequest = rawSignals.some((s) => STRONG_REQUEST_IDS.has(s.id));

  // A routine OTP notification: mentions OTP, has NO substantive scam signals.
  const isRoutineOtp = mentionsOtp && substantiveSignals.length === 0;

  // On a routine OTP notification, drop lone benign bank-name matches so it stays Low (0).
  const signals = isRoutineOtp ? [] : rawSignals;

  const rawScore = signals.reduce((total, s) => total + s.weight, 0);
  let score = Math.min(100, rawScore);

  // Guarantee: one isolated keyword/signal NEVER produces High risk.
  const qualifiesForHigh =
    score >= RISK_THRESHOLDS.high &&
    signals.length >= 2 &&
    (hasStrongRequest || substantiveSignals.length >= 2);

  let level: RiskLevel = 'low';
  let levelLabel: RiskLevelLabel = 'Low';

  if (qualifiesForHigh) {
    level = 'high';
    levelLabel = 'High';
  } else if (score >= RISK_THRESHOLDS.medium && signals.length >= 1) {
    level = 'medium';
    levelLabel = 'Medium';
    // Keep capped below High threshold when not meeting multi-signal High gate.
    score = Math.min(score, RISK_THRESHOLDS.high - 1);
  } else if (signals.length === 1 && WEAK_CONTEXT_ONLY_IDS.has(signals[0].id)) {
    // One isolated weak mention stays Low.
    level = 'low';
    levelLabel = 'Low';
  }

  const category = classifyCategory(message, signals, level);
  const checklistIds = buildChecklistIds(signals, level, isRoutineOtp);
  const wordCount = message.split(/\s+/).filter(Boolean).length;
  const isShortInput =
    message.length < INPUT_SETTINGS.minRecommendedLength || wordCount < 3;

  return {
    score,
    level,
    levelLabel,
    category,
    categoryLabel: CATEGORY_LABELS[category].en,
    signals,
    checklistIds,
    isShortInput,
    isRoutineOtp,
    hasReassuringOtpWarning,
  };
}
