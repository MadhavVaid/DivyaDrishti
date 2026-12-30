/**
 * Stateful, local, rule-based 3-path Scam Safety Chat engine (English & Hindi).
 *
 * Three clear starting paths:
 *   1. learn    — Learn about scams (10 core topics + smart follow-ups)
 *   2. received — Received a suspicious message or call (triage + tailored steps)
 *   3. link     — Opened a suspicious link (triage + calm, non-alarmist steps)
 *
 * Zero backend, external APIs, API keys, or network requests.
 * Tracks session state so answers adapt without repeating generic warnings.
 */

import type { Language } from './i18n.ts';

export type ChatPath = 'menu' | 'learn' | 'received' | 'link';

export type LearnTopic =
  | 'phishing'
  | 'otp_pin'
  | 'upi_qr'
  | 'bank_delivery'
  | 'impersonation'
  | 'job_investment'
  | 'romance'
  | 'remote_access'
  | 'suspicious_links'
  | 'recovery';

export type ReceivedAction =
  | 'only_received'
  | 'replied'
  | 'clicked'
  | 'paid'
  | 'shared_details';

export type LinkOutcome =
  | 'only_viewed'
  | 'entered_info'
  | 'downloaded'
  | 'permissions'
  | 'paid';

export type Localized = { en: string; hi: string };

export interface ChatOption {
  id: string;
  label: Localized;
  kind: 'path' | 'topic' | 'received_action' | 'link_outcome' | 'clarify';
  value: string;
}

export interface ChatSession {
  path: ChatPath;
  topicsAsked: LearnTopic[];
  lastTopic: LearnTopic | null;
  receivedChannel: 'message' | 'call' | null;
  receivedAction: ReceivedAction | null;
  linkOutcome: LinkOutcome | null;
  lastResponseKey: string | null;
  turnCount: number;
}

export interface BotReply {
  key: string;
  text: Localized;
  followUp?: Localized;
  options: ChatOption[];
}

export function createInitialSession(): ChatSession {
  return {
    path: 'menu',
    topicsAsked: [],
    lastTopic: null,
    receivedChannel: null,
    receivedAction: null,
    linkOutcome: null,
    lastResponseKey: null,
    turnCount: 0,
  };
}

// ---------- UI Copy ----------

export const CHAT_CHROME = {
  en: {
    title: 'Scam Safety Chat',
    badge: 'AI + local guide',
    menuIntro:
      'Choose a path or ask an open-ended question. Chatbot messages are sent to Google Gemini to generate replies — never paste real OTPs, PINs, passwords, or full card details.',
    switchPath: 'Switch path',
    startOver: 'Start over',
    clear: 'Clear',
    minimise: 'Minimise',
    close: 'Close',
    placeholderMenu: 'Choose a path or ask a safety question…',
    placeholderLearn: 'Ask about OTPs, UPI, phishing, jobs, links…',
    placeholderReceived: 'Tell me what happened (no real OTPs/PINs)…',
    placeholderLink: 'Tell me what happened after opening it…',
    send: 'Send',
    emptyHint: 'Type a short message or pick one of the choices above.',
    tooLongHint: 'Please keep your question under 600 characters.',
    you: 'You',
    bot: 'Local guide',
    botAi: 'AI guide (Gemini)',
    thinking: 'Getting a response…',
    statusNotConfigured:
      'AI chat isn’t configured yet — showing local safety guidance instead.',
    statusRateLimit:
      'AI chat is busy right now — showing local safety guidance instead.',
    statusUnavailable:
      'Couldn’t reach AI chat right now — showing local safety guidance instead.',
    hiddenSensitive: '[Sensitive details hidden — not sent, repeated, or stored]',
    disclaimer:
      'Chatbot messages are sent to Google Gemini when configured (local fallback otherwise). Cannot verify senders or guarantee outcomes. The separate message checker stays on your device.',
    pathLabels: {
      menu: 'Choose a path',
      learn: 'Learn about scams',
      received: 'Suspicious message or call',
      link: 'Opened a suspicious link',
    },
    inputAria: 'Type a message in Scam Safety Chat',
    logAria: 'Scam Safety Chat conversation',
    launcherStart: 'Start a conversation',
  },
  hi: {
    title: 'स्कैम सुरक्षा चैट',
    badge: 'AI + लोकल गाइड',
    menuIntro:
      'एक रास्ता चुनें या अपना सवाल पूछें। चैटबॉट के संदेश उत्तर बनाने के लिए Google Gemini को भेजे जाते हैं — असली OTP, PIN, पासवर्ड या पूरी कार्ड जानकारी कभी न लिखें।',
    switchPath: 'रास्ता बदलें',
    startOver: 'फिर से शुरू करें',
    clear: 'साफ़ करें',
    minimise: 'छोटा करें',
    close: 'बंद करें',
    placeholderMenu: 'रास्ता चुनें या सुरक्षा सवाल लिखें…',
    placeholderLearn: 'OTP, UPI, फ़िशिंग, नौकरी, लिंक के बारे में पूछें…',
    placeholderReceived: 'क्या हुआ बताएं (असली OTP/PIN न लिखें)…',
    placeholderLink: 'लिंक खुलने के बाद क्या हुआ बताएं…',
    send: 'भेजें',
    emptyHint: 'एक छोटा संदेश लिखें या ऊपर दिए गए विकल्पों में से चुनें।',
    tooLongHint: 'कृपया अपना सवाल 600 अक्षरों से कम रखें।',
    you: 'आप',
    bot: 'लोकल गाइड',
    botAi: 'AI गाइड (Gemini)',
    thinking: 'उत्तर तैयार हो रहा है…',
    statusNotConfigured:
      'AI चैट अभी कॉन्फ़िगर नहीं है — स्थानीय सुरक्षा सलाह दिखाई जा रही है।',
    statusRateLimit:
      'AI चैट अभी व्यस्त है — स्थानीय सुरक्षा सलाह दिखाई जा रही है।',
    statusUnavailable:
      'AI चैट से संपर्क नहीं हो सका — स्थानीय सुरक्षा सलाह दिखाई जा रही है।',
    hiddenSensitive: '[संवेदनशील जानकारी छिपाई गई — भेजी, दोहराई या सहेजी नहीं गई]',
    disclaimer:
      'कॉन्फ़िगर होने पर चैट संदेश Google Gemini को जाते हैं (अन्यथा लोकल गाइड)। भेजने वाले की पुष्टि या गारंटी नहीं देता। अलग मैसेज चेकर हमेशा आपके डिवाइस पर ही चलता है।',
    pathLabels: {
      menu: 'विकल्प चुनें',
      learn: 'ठगी के बारे में जानें',
      received: 'संदिग्ध मैसेज या कॉल',
      link: 'संदिग्ध लिंक खुल गया',
    },
    inputAria: 'स्कैम सुरक्षा चैट में संदेश लिखें',
    logAria: 'स्कैम सुरक्षा चैट बातचीत',
    launcherStart: 'बातचीत शुरू करें',
  },
} as const;

export const START_PATH_OPTIONS: ChatOption[] = [
  {
    id: 'path-learn',
    kind: 'path',
    value: 'learn',
    label: {
      en: 'I want to learn about scams',
      hi: 'मैं ठगी (स्कैम) के बारे में जानना चाहता/चाहती हूँ',
    },
  },
  {
    id: 'path-received',
    kind: 'path',
    value: 'received',
    label: {
      en: 'I received a suspicious message or call',
      hi: 'मुझे एक संदिग्ध मैसेज या कॉल आया है',
    },
  },
  {
    id: 'path-link',
    kind: 'path',
    value: 'link',
    label: {
      en: 'I opened a suspicious link',
      hi: 'मैंने एक संदिग्ध लिंक खोल दिया है',
    },
  },
];

const RECEIVED_OPTIONS: ChatOption[] = [
  {
    id: 'rx-only',
    kind: 'received_action',
    value: 'only_received',
    label: { en: 'I only received it', hi: 'मैंने केवल देखा है' },
  },
  {
    id: 'rx-replied',
    kind: 'received_action',
    value: 'replied',
    label: { en: 'I replied', hi: 'मैंने जवाब दिया' },
  },
  {
    id: 'rx-clicked',
    kind: 'received_action',
    value: 'clicked',
    label: { en: 'I clicked a link', hi: 'मैंने लिंक पर क्लिक किया' },
  },
  {
    id: 'rx-paid',
    kind: 'received_action',
    value: 'paid',
    label: { en: 'I paid money', hi: 'मैंने पैसे भेज दिए' },
  },
  {
    id: 'rx-shared',
    kind: 'received_action',
    value: 'shared_details',
    label: { en: 'I shared details', hi: 'मैंने जानकारी साझा की' },
  },
];

const LINK_OPTIONS: ChatOption[] = [
  {
    id: 'lk-view',
    kind: 'link_outcome',
    value: 'only_viewed',
    label: { en: 'Only viewed the page', hi: 'केवल पेज देखा' },
  },
  {
    id: 'lk-enter',
    kind: 'link_outcome',
    value: 'entered_info',
    label: { en: 'Entered information', hi: 'जानकारी दर्ज की' },
  },
  {
    id: 'lk-dl',
    kind: 'link_outcome',
    value: 'downloaded',
    label: { en: 'Downloaded something', hi: 'कुछ डाउनलोड किया' },
  },
  {
    id: 'lk-perm',
    kind: 'link_outcome',
    value: 'permissions',
    label: { en: 'Granted permissions', hi: 'परमिशन दे दी' },
  },
  {
    id: 'lk-paid',
    kind: 'link_outcome',
    value: 'paid',
    label: { en: 'Paid money', hi: 'पैसे भेज दिए' },
  },
];

const TOPIC_LABELS: Record<LearnTopic, Localized> = {
  phishing: { en: 'Phishing', hi: 'फ़िशिंग' },
  otp_pin: { en: 'OTP & PIN safety', hi: 'OTP और PIN सुरक्षा' },
  upi_qr: { en: 'UPI & QR scams', hi: 'UPI और QR ठगी' },
  bank_delivery: { en: 'Fake bank or delivery alerts', hi: 'नकली बैंक / डिलीवरी मैसेज' },
  impersonation: { en: 'Impersonation', hi: 'फर्जी पहचान' },
  job_investment: { en: 'Job & investment scams', hi: 'नौकरी और निवेश ठगी' },
  romance: { en: 'Romance scams', hi: 'रोमांस स्कैम' },
  remote_access: { en: 'Remote-access apps', hi: 'रिमोट-एक्सेस ऐप' },
  suspicious_links: { en: 'Suspicious links', hi: 'संदिग्ध लिंक' },
  recovery: { en: 'Recovery scams', hi: 'रिकवरी स्कैम' },
};

const RELATED_TOPIC: Record<LearnTopic, LearnTopic[]> = {
  phishing: ['suspicious_links', 'otp_pin', 'bank_delivery'],
  otp_pin: ['upi_qr', 'impersonation', 'remote_access'],
  upi_qr: ['otp_pin', 'bank_delivery', 'recovery'],
  bank_delivery: ['suspicious_links', 'impersonation', 'phishing'],
  impersonation: ['otp_pin', 'remote_access', 'recovery'],
  job_investment: ['upi_qr', 'recovery', 'impersonation'],
  romance: ['job_investment', 'recovery', 'upi_qr'],
  remote_access: ['otp_pin', 'impersonation', 'bank_delivery'],
  suspicious_links: ['phishing', 'bank_delivery', 'remote_access'],
  recovery: ['impersonation', 'job_investment', 'upi_qr'],
};

const TOPIC_CONTENT: Record<LearnTopic, { text: Localized; followUp: Localized }> = {
  phishing: {
    text: {
      en: 'Phishing uses fake texts, emails, or lookalike websites to trick people into typing passwords, OTPs, or card details. Check the actual web address carefully — and better yet, open the official app directly instead of using links in messages.',
      hi: 'फ़िशिंग में नकली मैसेज, ईमेल या मिलती-जुलती वेबसाइट से पासवर्ड, OTP या कार्ड विवरण मांगा जाता है। वेब पते को ध्यान से देखें — और बेहतर है कि लिंक पर जाने के बजाय सीधे आधिकारिक ऐप खोलें।',
    },
    followUp: {
      en: 'Would you like to know how to spot suspicious links or fake bank alerts?',
      hi: 'क्या आप संदिग्ध लिंक या नकली बैंक मैसेज पहचानना जानना चाहते हैं?',
    },
  },
  otp_pin: {
    text: {
      en: 'An OTP, UPI PIN, or password acts like a key to approve logins or payments. Depending on the service, sharing it could let someone authorise an action on your account. Legitimate banks and apps do not ask you to share these codes in chats or calls.',
      hi: 'OTP, UPI PIN या पासवर्ड खाते में लॉग इन या भुगतान की चाबी जैसा होता है। सेवा के अनुसार, इसे साझा करने से कोई और आपके खाते पर कार्रवाई को मंज़ूरी दे सकता है। असली बैंक इन्हें चैट या कॉल पर नहीं मांगते।',
    },
    followUp: {
      en: 'Want to hear how UPI and QR code requests can catch people off guard?',
      hi: 'क्या आप जानना चाहते हैं कि UPI और QR कोड से जुड़ी ठगी कैसे होती है?',
    },
  },
  upi_qr: {
    text: {
      en: 'In UPI and QR scams, someone may send a collect request or QR code claiming you will receive a refund, prize, or payment. Remember: scanning a QR code and entering your UPI PIN sends money out — you never enter a PIN to receive money.',
      hi: 'UPI और QR ठगी में रिफंड, इनाम या भुगतान देने के बहाने कलेक्ट रिक्वेस्ट या QR कोड भेजा जाता है। याद रखें: QR स्कैन कर UPI PIN डालने से पैसा जाता है, आता नहीं। पैसे पाने के लिए PIN की जरूरत नहीं होती।',
    },
    followUp: {
      en: 'Curious about recovery scams that target people after a bad payment?',
      hi: 'क्या आप रिकवरी स्कैम के बारे में जानना चाहते हैं जो गलत भुगतान के बाद लोगों को निशाना बनाते हैं?',
    },
  },
  bank_delivery: {
    text: {
      en: 'Fake bank or delivery messages often create urgency — like “KYC expired” or “parcel held for a small fee” — to get you to click before checking. Skip the link and check status inside the official banking, shopping, or courier app you already use.',
      hi: 'नकली बैंक या डिलीवरी मैसेज अक्सर जल्दबाजी बनाते हैं — जैसे “KYC खत्म” या “छोटी फीस के लिए पार्सल रुका”। लिंक छोड़ें और सीधे अपने आधिकारिक बैंक, शॉपिंग या कूरियर ऐप में स्थिति जांचें।',
    },
    followUp: {
      en: 'Would you like tips on spotting impersonation calls too?',
      hi: 'क्या आप फर्जी पहचान (इम्पर्सनेशन) वाली कॉल पहचानने के तरीके भी जानना चाहते हैं?',
    },
  },
  impersonation: {
    text: {
      en: 'Impersonators pretend to be a bank, courier, police/customs officer, tech support, or even a relative in urgent trouble. Even a convincing caller ID can be spoofed. Hang up or close the chat and call back using a verified number from the official website or your contacts.',
      hi: 'ठग बैंक, कूरियर, पुलिस/कस्टम अधिकारी, सपोर्ट टीम या किसी परिचित बनकर बात करते हैं। कॉल पर दिखने वाला नंबर भी नकली हो सकता है। कॉल या चैट बंद करें और आधिकारिक वेबसाइट या अपने पुराने नंबर से दोबारा संपर्क करें।',
    },
    followUp: {
      en: 'Want to learn why scammers ask people to install remote-access apps?',
      hi: 'क्या आप जानना चाहते हैं कि ठग रिमोट-एक्सेस ऐप क्यों इंस्टॉल करवाते हैं?',
    },
  },
  job_investment: {
    text: {
      en: 'Job and investment scams often promise easy daily earnings, simple rating tasks, or “guaranteed” returns — then ask for upfront deposits or fees to unlock profits. Pause if an offer sounds unusually good, asks for money first, or moves you into private Telegram/WhatsApp groups.',
      hi: 'नौकरी और निवेश ठगी में आसान कमाई, रेटिंग टास्क या “पक्के मुनाफे” का वादा किया जाता है — फिर पैसे निकालने के लिए पहले जमा करने या फीस भरने को कहा जाता है। अगर शुरुआत में पैसे मांगे जाएं तो तुरंत रुककर जांच करें।',
    },
    followUp: {
      en: 'Would you like to know how recovery scams try to take advantage afterwards?',
      hi: 'क्या आप जानना चाहते हैं कि नुकसान के बाद रिकवरी स्कैम कैसे काम करते हैं?',
    },
  },
  romance: {
    text: {
      en: 'Romance scams build emotional trust over weeks or months before asking for money — often for a sudden emergency, travel ticket, or crypto/investment tip. A common pattern is always having an excuse to avoid meeting or doing a live video call. Never send money or share account details with someone you only know online.',
      hi: 'रोमांस स्कैम में हफ्तों या महीनों तक भरोसा जीता जाता है और फिर अचानक किसी बीमारी, टिकट या निवेश के नाम पर पैसे मांगे जाते हैं। ऐसे लोग अक्सर मिलने या वीडियो कॉल से बचते हैं। केवल ऑनलाइन परिचित को पैसे न भेजें।',
    },
    followUp: {
      en: 'Want to check how fake investment tips overlap with online chats?',
      hi: 'क्या आप ऑनलाइन चैट में आने वाले नकली निवेश सुझावों के बारे में जानना चाहते हैं?',
    },
  },
  remote_access: {
    text: {
      en: 'Remote-access apps (like AnyDesk, TeamViewer, or QuickSupport) let another person view or control your phone or computer screen. Scammers pose as support staff asking you to install one to “fix KYC” or “process a refund,” then watch your OTPs and banking apps. Only use these apps with someone you fully know and trust.',
      hi: 'रिमोट-एक्सेस ऐप (जैसे AnyDesk, TeamViewer या QuickSupport) से कोई दूसरा व्यक्ति आपकी स्क्रीन देख या नियंत्रित कर सकता है। ठग सपोर्ट अधिकारी बनकर “KYC सुधारने” या “रिफंड” के नाम पर इन्हें इंस्टॉल करवाते हैं। इन्हें किसी अनजान के कहने पर कभी इंस्टॉल न करें।',
    },
    followUp: {
      en: 'Would you like to know what to check if you think a suspicious link was opened?',
      hi: 'क्या आप जानना चाहते हैं कि संदिग्ध लिंक खुलने पर क्या जांचना चाहिए?',
    },
  },
  suspicious_links: {
    text: {
      en: 'Suspicious links often hide behind shorteners (like bit.ly), use strange endings (.xyz, .top), or misspell familiar brand names slightly. Check carefully before tapping — when a message involves money or your account, go straight to the official app instead.',
      hi: 'संदिग्ध लिंक अक्सर छोटे URL (जैसे bit.ly), अजीब डोमेन (.xyz, .top) या ब्रांड नाम की हल्की गलत स्पेलिंग में छिपे होते हैं। पैसे या खाते से जुड़े मैसेज में लिंक पर जाने के बजाय सीधे आधिकारिक ऐप खोलें।',
    },
    followUp: {
      en: 'Want to read about phishing pages and how they imitate real sites?',
      hi: 'क्या आप फ़िशिंग पेजों के बारे में और जानना चाहते हैं?',
    },
  },
  recovery: {
    text: {
      en: 'Recovery scams target people who already lost money, claiming to be “hackers,” “cyber agents,” or “refund specialists” who can get funds back for a fee. No stranger online can guarantee recovery. Work only with your bank, payment provider, or official cyber-crime authorities (such as 1930 in India).',
      hi: 'रिकवरी स्कैम पहले से नुकसान झेल चुके लोगों को निशाना बनाते हैं और फीस लेकर पैसे वापस दिलाने का वादा करते हैं। कोई भी ऑनलाइन अनजान व्यक्ति पैसे वापसी की गारंटी नहीं दे सकता। केवल अपने बैंक या आधिकारिक साइबर हेल्पलाइन (जैसे भारत में 1930) से ही संपर्क करें।',
    },
    followUp: {
      en: 'Do you want to switch to help steps for a message or link you received?',
      hi: 'क्या आप किसी मिले हुए मैसेज या खुले हुए लिंक के लिए कदम देखना चाहते हैं?',
    },
  },
};

// ---------- Helpers ----------

function topicOption(topic: LearnTopic): ChatOption {
  return {
    id: `topic-${topic}`,
    kind: 'topic',
    value: topic,
    label: TOPIC_LABELS[topic],
  };
}

function pickFollowUpTopics(
  asked: LearnTopic[],
  anchor: LearnTopic | null,
): ChatOption[] {
  const pool = anchor
    ? [...RELATED_TOPIC[anchor], ...(Object.keys(TOPIC_LABELS) as LearnTopic[])]
    : (['phishing', 'otp_pin', 'upi_qr', 'bank_delivery'] as LearnTopic[]);
  const seen = new Set<LearnTopic>(asked);
  const picks: LearnTopic[] = [];
  for (const t of pool) {
    if (!seen.has(t)) {
      seen.add(t);
      picks.push(t);
    }
    if (picks.length === 2) break;
  }
  return picks.map(topicOption);
}

/**
 * Detects real-looking sensitive values (OTPs, PINs, passwords, full card/account
 * numbers) so they are never repeated back or saved in the transcript.
 */
export function containsSensitiveDetails(text: string): boolean {
  const compactDigits = text.replace(/[\s-]/g, '');
  if (/\d{12,19}/.test(compactDigits)) return true;

  if (
    /\b(my\s+)?(otp|pin|mpin|cvv|cvc|passcode|password|pwd|card|acct|account)\s*(is|no\.?|number|#|:|=)\s*\S{3,}/i.test(
      text,
    ) ||
    /(मेरा\s+)?(ओटीपी|पिन|पासवर्ड|सीवीवी|कार्ड नंबर|खाता नंबर)\s*(है|:|=)\s*\S{3,}/.test(
      text,
    )
  ) {
    return true;
  }

  if (
    (/\b(otp|pin|mpin|cvv|cvc|passcode|code)\b/i.test(text) ||
      /ओटीपी|पिन|सीवीवी|कोड/.test(text)) &&
    /\b\d{4,8}\b/.test(text)
  ) {
    return true;
  }

  return false;
}

function detectLearnTopic(text: string): LearnTopic | null {
  const q = text.toLowerCase();

  if (
    /\b(recover|recovery|get my money back|get money back|refund agent|chargeback scam|lost money hacker)\b/.test(
      q,
    ) ||
    /रिकवरी|पैसे वापस दिला|खोए पैसे|वापसी एजेंट/.test(q)
  ) {
    return 'recovery';
  }
  if (
    /\b(anydesk|teamviewer|quicksupport|rustdesk|remote ?access|screen ?shar|control my phone|support app)\b/.test(
      q,
    ) ||
    /रिमोट|स्क्रीन शेयर|एनीडेस्क|टीमव्यूअर|फ़ोन कंट्रोल/.test(q)
  ) {
    return 'remote_access';
  }
  if (
    /\b(romance|dating|boyfriend|girlfriend|online partner|relationship|catfish|love scam)\b/.test(
      q,
    ) ||
    /रोमांस|डेटिंग|ऑनलाइन दोस्ती|प्यार|पार्टनर/.test(q)
  ) {
    return 'romance';
  }
  if (
    /\b(job|task scam|part[- ]time|work from home|wfh|invest|investment|crypto|trading|stock tip|guaranteed return|ponzi)\b/.test(
      q,
    ) ||
    /नौकरी|जॉब|टास्क|घर बैठे|निवेश|इन्वेस्ट|क्रिप्टो|ट्रेडिंग|मुनाफा/.test(q)
  ) {
    return 'job_investment';
  }
  if (
    /\b(qr|qr code|upi|collect request|scan to receive|phonepe|gpay|paytm|pin to receive|pay to receive)\b/.test(
      q,
    ) ||
    /क्यूआर|यूपीआई|कलेक्ट रिक्वेस्ट|स्कैन कर/.test(q)
  ) {
    return 'upi_qr';
  }
  if (
    /\b(otp|one[- ]time|pin|mpin|cvv|password|passcode|secret code)\b/.test(q) ||
    /ओटीपी|पिन|पासवर्ड|सीवीवी|गुप्त कोड/.test(q)
  ) {
    return 'otp_pin';
  }
  if (
    /\b(impersonat|pretend|digital arrest|police|cbi|customs officer|fake support|spoof|caller id|boss scam|relative)\b/.test(
      q,
    ) ||
    /फर्जी पहचान|इम्पर्सनेशन|डिजिटल अरेस्ट|पुलिस बनकर|बैंक अधिकारी बनकर|नकली सपोर्ट/.test(
      q,
    )
  ) {
    return 'impersonation';
  }
  if (
    /\b(delivery|parcel|courier|redelivery|customs fee|kyc|bank alert|bank message|account block|frozen|sms alert)\b/.test(
      q,
    ) ||
    /डिलीवरी|पार्सल|कूरियर|बैंक अलर्ट|बैंक मैसेज|केवाईसी|खाता बंद|खाता ब्लॉक/.test(
      q,
    )
  ) {
    return 'bank_delivery';
  }
  if (
    /\b(phish|phishing|smishing|vishing|lookalike|fake website|fake email|fake login)\b/.test(
      q,
    ) ||
    /फ़िशिंग|फिशिंग|नकली वेबसाइट|नकली ईमेल|नकली लॉगिन/.test(q)
  ) {
    return 'phishing';
  }
  if (
    /\b(link|url|bit\.ly|tinyurl|short link|suspicious link|website|domain|xyz)\b/.test(
      q,
    ) ||
    /लिंक|वेबसाइट|यूआरएल/.test(q)
  ) {
    return 'suspicious_links';
  }

  return null;
}

function detectReceivedAction(text: string): ReceivedAction | null {
  const q = text.toLowerCase();
  if (
    /\b(paid|sent money|transferred|sent rs|sent ₹|sent \$|gave money|debited|lost money)\b/.test(
      q,
    ) ||
    /पैसे भेज|भुगतान कर|ट्रांसफर कर|पैसे कट|रुपये भेज/.test(q)
  ) {
    return 'paid';
  }
  if (
    /\b(shared|gave (my |the )?(otp|pin|password|details|card|info)|told (them|him|her)|entered|disclosed)\b/.test(
      q,
    ) ||
    /साझा कर|बता दिया|दे दिया|OTP दिया|जानकारी दे|दर्ज कर/.test(q)
  ) {
    return 'shared_details';
  }
  if (
    /\b(clicked|opened|tapped|visited)\b/.test(q) ||
    /क्लिक किया|खोल दिया|लिंक खोला|खोला/.test(q)
  ) {
    return 'clicked';
  }
  if (
    /\b(replied|responded|answered|messaged back|called back|talked|spoke)\b/.test(
      q,
    ) ||
    /जवाब दिया|रिप्लाई किया|बात की|कॉल बैक/.test(q)
  ) {
    return 'replied';
  }
  if (
    /\b(only received|just received|haven't|did not|didn't|nothing|just saw|only saw|only read|ignored)\b/.test(
      q,
    ) ||
    /सिर्फ देखा|केवल देखा|कुछ नहीं किया|जवाब नहीं|सिर्फ आया/.test(q)
  ) {
    return 'only_received';
  }
  return null;
}

function detectLinkOutcome(text: string): LinkOutcome | null {
  const q = text.toLowerCase();
  if (
    /\b(paid|sent money|transferred|card charged|debited)\b/.test(q) ||
    /पैसे भेज|भुगतान कर|ट्रांसफर कर|पैसे कट/.test(q)
  ) {
    return 'paid';
  }
  if (
    /\b(download|installed|apk|file|app|exe|pdf)\b/.test(q) ||
    /डाउनलोड|इंस्टॉल|फ़ाइल|ऐप डाउनलोड/.test(q)
  ) {
    return 'downloaded';
  }
  if (
    /\b(permission|allow|camera|sms access|notification|accessibility|contacts|location)\b/.test(
      q,
    ) ||
    /परमिशन|अनुमति|एक्सेस|अलाउ/.test(q)
  ) {
    return 'permissions';
  }
  if (
    /\b(entered|typed|logged in|log in|submitted|filled|password|otp|card|bank details|info|details)\b/.test(
      q,
    ) ||
    /जानकारी दर्ज|पासवर्ड डाला|OTP डाला|फॉर्म भरा|लॉग इन किया|डाला/.test(q)
  ) {
    return 'entered_info';
  }
  if (
    /\b(only viewed|just viewed|just looked|closed it|only opened|did nothing|didn't enter|nothing)\b/.test(
      q,
    ) ||
    /सिर्फ देखा|केवल देखा|बंद कर दिया|कुछ नहीं किया|कुछ नहीं डाला/.test(q)
  ) {
    return 'only_viewed';
  }
  return null;
}

function isClearlyOffTopic(text: string): boolean {
  const q = text.toLowerCase();
  const hasSafetyWord =
    /\b(scam|fraud|phish|otp|pin|upi|qr|bank|link|url|call|sms|message|msg|pay|money|card|account|password|hack|verify|safe|fake|real|kyc|parcel|delivery|refund|prize|job|invest|crypto|romance|remote|anydesk|recovery|reply|click|download|permission|trust|block|report|cyber|1930|cheat)\b/.test(
      q,
    ) ||
    /ठगी|स्कैम|फ्रॉड|ओटीपी|पिन|यूपीआई|बैंक|लिंक|कॉल|मैसेज|पैसे|खाता|पासवर्ड|असली|नकली|केवाईसी|पार्सल|डिलीवरी|रिफंड|इनाम|नौकरी|निवेश|रोमांस|क्लिक|डाउनलोड|परमिशन|रिपोर्ट/.test(
      q,
    );
  if (hasSafetyWord) return false;

  return (
    /\b(weather|temperature|rain|recipe|cook|cricket|football|score|movie|song|music|joke|poem|math|homework|essay|code|python|javascript|translate|capital of|who won|stock price|horoscope|game)\b/.test(
      q,
    ) ||
    /मौसम|खाना|रेसिपी|क्रिकेट|मैच|फिल्म|गाना|चुटकुला|गणित|कविता/.test(q)
  );
}

function isUnclear(text: string): boolean {
  const trimmed = text.trim();
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (trimmed.length <= 2) return true;
  if (
    words.length <= 2 &&
    /^(hi|hello|hey|ok|okay|hmm|help|what|huh|idk|not sure|maybe|yes|no|namaste|नमस्ते|हाय|हेलो|ठीक|पता नहीं|\?+)[!?.]*$/i.test(
      trimmed,
    )
  ) {
    return true;
  }
  return false;
}

// ---------- Path starters ----------

export function startPath(
  path: Exclude<ChatPath, 'menu'>,
  session: ChatSession,
): { session: ChatSession; reply: BotReply } {
  const next: ChatSession = {
    ...session,
    path,
    receivedChannel: null,
    receivedAction: null,
    linkOutcome: null,
    turnCount: session.turnCount + 1,
  };

  if (path === 'learn') {
    next.lastResponseKey = 'start_learn';
    return {
      session: next,
      reply: {
        key: 'start_learn',
        text: {
          en: 'Happy to explain. Ask me any scam-safety question in your own words — or pick a topic below.',
          hi: 'मैं आसान भाषा में समझा दूँगा। ठगी सुरक्षा से जुड़ा कोई भी सवाल अपने शब्दों में पूछें — या नीचे से कोई विषय चुनें।',
        },
        options: [
          topicOption('phishing'),
          topicOption('otp_pin'),
          topicOption('upi_qr'),
          topicOption('bank_delivery'),
        ],
      },
    };
  }

  if (path === 'received') {
    next.lastResponseKey = 'start_received';
    return {
      session: next,
      reply: {
        key: 'start_received',
        text: {
          en: 'Thanks for pausing to check. To give the right next step — what happened with the message or call?',
          hi: 'रुककर जांच करने के लिए अच्छा किया। सही सलाह देने के लिए बताएं — उस मैसेज या कॉल के साथ क्या हुआ?',
        },
        options: RECEIVED_OPTIONS,
      },
    };
  }

  next.lastResponseKey = 'start_link';
  return {
    session: next,
    reply: {
      key: 'start_link',
      text: {
        en: 'Stay calm — opening a link alone does not automatically mean your device is compromised. Don’t enter anything else on that page. What happened after it opened?',
        hi: 'शांत रहें — केवल लिंक खुलने का मतलब यह नहीं है कि आपका डिवाइस हैक हो गया। उस पेज पर और कुछ दर्ज न करें। लिंक खुलने के बाद क्या हुआ?',
      },
      options: LINK_OPTIONS,
    },
  };
}

// ---------- Action responders ----------

function buildReceivedReply(
  action: ReceivedAction,
  channel: 'message' | 'call' | null,
  session: ChatSession,
): { session: ChatSession; reply: BotReply } {
  const next: ChatSession = {
    ...session,
    path: 'received',
    receivedAction: action,
    lastResponseKey: `rx_${action}`,
    turnCount: session.turnCount + 1,
  };
  const nounEn =
    channel === 'call'
      ? 'call'
      : channel === 'message'
        ? 'message'
        : 'message or call';
  const nounHi =
    channel === 'call'
      ? 'कॉल'
      : channel === 'message'
        ? 'मैसेज'
        : 'मैसेज या कॉल';

  switch (action) {
    case 'only_received':
      return {
        session: next,
        reply: {
          key: `rx_${action}`,
          text: {
            en: `Good news — since you only received the ${nounEn}, you’re in control. Verify it separately by opening the official app or calling a number you already trust, not the one in the ${nounEn}.`,
            hi: `अच्छी बात है — चूँकि आपको केवल ${nounHi} मिला है, स्थिति आपके नियंत्रण में है। जांच करने के लिए ${nounHi} में दिए नंबर या लिंक के बजाय आधिकारिक ऐप खोलें या पहले से सहेजे नंबर पर कॉल करें।`,
          },
          followUp: {
            en: 'Did it mention a specific topic like KYC, a parcel, or a prize you’d like to check?',
            hi: 'क्या इसमें KYC, पार्सल या इनाम जैसी कोई बात थी जिसे आप समझना चाहते हैं?',
          },
          options: [topicOption('bank_delivery'), topicOption('impersonation')],
        },
      };
    case 'replied':
      return {
        session: next,
        reply: {
          key: `rx_${action}`,
          text: {
            en: 'That’s okay — no need to panic. Simply replying doesn’t mean money is lost, though you may get more follow-up attempts. Stop replying in that thread, block the sender if it looks off, and verify anything important through an official app.',
            hi: 'कोई बात नहीं — घबराने की जरूरत नहीं है। सिर्फ जवाब देने से पैसे नहीं कटते, लेकिन और दबाव वाले मैसेज आ सकते हैं। अब उस चैट में जवाब देना बंद करें, संदिग्ध लगे तो ब्लॉक करें और जरूरी बात आधिकारिक ऐप में जांचें।',
          },
          followUp: {
            en: 'Did you also click a link or share any account details during the reply?',
            hi: 'क्या आपने जवाब देते समय कोई लिंक खोला या खाते की कोई जानकारी भी साझा की?',
          },
          options: [RECEIVED_OPTIONS[2], RECEIVED_OPTIONS[4]],
        },
      };
    case 'clicked':
      return {
        session: { ...next, path: 'link' },
        reply: {
          key: 'rx_clicked_handoff',
          text: {
            en: 'Opening a link alone doesn’t confirm your device is compromised. Close the page without entering more details. What happened after it opened?',
            hi: 'सिर्फ लिंक खुलने से यह पक्का नहीं होता कि आपका डिवाइस खराब हो गया। और कुछ डाले बिना पेज बंद करें। लिंक खुलने के बाद क्या हुआ?',
          },
          options: LINK_OPTIONS,
        },
      };
    case 'paid':
      return {
        session: next,
        reply: {
          key: `rx_${action}`,
          text: {
            en: 'You’re not alone — scammers design these requests to pressure people. Contact your bank or payment provider right away using the official app or helpline on your card, share the transaction reference, and ask about dispute options. Keep screenshots of the payment and message. In India, you can also report cyber fraud on 1930 or cybercrime.gov.in.',
            hi: 'खुद को दोष न दें — ठग ऐसे संदेश बहुत दबाव डालकर भेजते हैं। कार्ड के पीछे छपे नंबर या आधिकारिक ऐप से तुरंत अपने बैंक/पेमेंट प्रदाता को संपर्क करें, लेन-देन का रेफरेंस नंबर बताएं और रिपोर्ट/डिस्प्यूट विकल्प पूछें। स्क्रीनशॉट संभालकर रखें। भारत में आप 1930 या cybercrime.gov.in पर भी शिकायत कर सकते हैं।',
          },
          followUp: {
            en: 'Watch out for anyone online promising to recover your money for a fee — want a quick tip on recovery scams?',
            hi: 'ऑनलाइन फीस लेकर पैसे वापस दिलाने का वादा करने वालों से सावधान रहें — क्या आप रिकवरी स्कैम के बारे में जानना चाहते हैं?',
          },
          options: [topicOption('recovery')],
        },
      };
    case 'shared_details':
      return {
        session: next,
        reply: {
          key: `rx_${action}`,
          text: {
            en: 'Please act calmly and quickly — no need to share any codes with me. If you gave account/card info or an OTP, contact your bank or payment provider through an official channel right away. Change any affected passwords or PINs in the official app, and review recent activity.',
            hi: 'शांत रहकर तुरंत कदम उठाएं — मुझे कोई कोड बताने की जरूरत नहीं है। अगर आपने खाते/कार्ड की जानकारी या OTP साझा किया है, तो आधिकारिक ऐप या कार्ड हेल्पलाइन से तुरंत बैंक से संपर्क करें। प्रभावित पासवर्ड या PIN आधिकारिक ऐप में बदलें और हाल के लेन-देन जांचें।',
          },
          options: [
            {
              id: 'rx-also-paid',
              kind: 'received_action',
              value: 'paid',
              label: { en: 'I also paid money', hi: 'मैंने पैसे भी भेज दिए' },
            },
          ],
        },
      };
  }
}

function buildLinkReply(
  outcome: LinkOutcome,
  session: ChatSession,
): { session: ChatSession; reply: BotReply } {
  const next: ChatSession = {
    ...session,
    path: 'link',
    linkOutcome: outcome,
    lastResponseKey: `lk_${outcome}`,
    turnCount: session.turnCount + 1,
  };

  switch (outcome) {
    case 'only_viewed':
      return {
        session: next,
        reply: {
          key: `lk_${outcome}`,
          text: {
            en: 'Closing it without entering anything was a smart move. Simply viewing a page does not usually compromise a modern, updated phone or browser. Just avoid going back to it, keep your browser updated, and block the sender if it felt suspicious.',
            hi: 'बिना कुछ दर्ज किए पेज बंद करना अच्छा कदम था। अपडेटेड फ़ोन या ब्राउज़र में केवल एक पेज देखने से आमतौर पर डिवाइस प्रभावित नहीं होता। बस दोबारा उस लिंक पर न जाएं, ब्राउज़र अपडेट रखें और संदिग्ध लगे तो भेजने वाले को ब्लॉक करें।',
          },
          followUp: {
            en: 'Want to check how to spot suspicious links next time?',
            hi: 'क्या आप अगली बार संदिग्ध लिंक पहचानना सीखना चाहते हैं?',
          },
          options: [topicOption('suspicious_links')],
        },
      };
    case 'entered_info':
      return {
        session: next,
        reply: {
          key: `lk_${outcome}`,
          text: {
            en: 'Thanks for telling me — you can still reduce the risk right now. Don’t enter anything more on that page. Change any password or login you typed using the official app or website (and anywhere else you reused it). If you entered banking or card details, contact your bank through an official channel immediately and turn on two-factor authentication.',
            hi: 'बताने के लिए धन्यवाद — आप अभी भी जोखिम कम कर सकते हैं। उस पेज पर और कुछ दर्ज न करें। जो भी पासवर्ड या लॉग इन डाला था, उसे आधिकारिक ऐप या वेबसाइट पर जाकर बदलें (और जहाँ वही पासवर्ड था वहाँ भी)। अगर बैंक या कार्ड जानकारी डाली थी, तो तुरंत आधिकारिक नंबर से बैंक से संपर्क करें और 2FA चालू करें।',
          },
          options: [
            {
              id: 'lk-also-paid',
              kind: 'link_outcome',
              value: 'paid',
              label: { en: 'I also made a payment', hi: 'मैंने भुगतान भी किया' },
            },
          ],
        },
      };
    case 'downloaded':
      return {
        session: next,
        reply: {
          key: `lk_${outcome}`,
          text: {
            en: 'Don’t open or install the downloaded file. Delete it right away from your Downloads folder and empty the trash if applicable. If you already opened or installed an unknown app, uninstall it from Settings, disconnect from the internet briefly if unsure, and run a security scan using your device’s built-in protection.',
            hi: 'डाउनलोड हुई फ़ाइल को न खोलें और न ही इंस्टॉल करें। उसे तुरंत Downloads फ़ोल्डर से डिलीट करें। अगर कोई अनजान ऐप इंस्टॉल हो गया है, तो Settings से अनइंस्टॉल करें, थोड़ा रुककर इंटरनेट बंद करें और अपने डिवाइस के बिल्ट-इन सिक्योरिटी स्कैन से जांच करें।',
          },
          followUp: {
            en: 'Did that app also ask for screen-sharing or SMS permissions?',
            hi: 'क्या उस ऐप ने स्क्रीन शेयरिंग या SMS जैसी अनुमतियां भी मांगी थीं?',
          },
          options: [LINK_OPTIONS[3]],
        },
      };
    case 'permissions':
      return {
        session: next,
        reply: {
          key: `lk_${outcome}`,
          text: {
            en: 'Close the site or app and revoke those permissions right away in your device or browser Settings (especially SMS, Notifications, Accessibility, Camera, or Remote-Access). Remove any unfamiliar app, restart your device, and keep an eye on your account activity.',
            hi: 'उस साइट या ऐप को बंद करें और तुरंत डिवाइस या ब्राउज़र Settings में जाकर दी गई अनुमतियां (खासकर SMS, Notifications, Accessibility, Camera या रिमोट-एक्सेस) हटा दें। कोई भी अनजान ऐप अनइंस्टॉल करें, डिवाइस रीस्टार्ट करें और खाते की गतिविधियां देखते रहें।',
          },
          options: [topicOption('remote_access')],
        },
      };
    case 'paid':
      return {
        session: next,
        reply: {
          key: `lk_${outcome}`,
          text: {
            en: 'Stay calm — act promptly rather than blaming yourself. Stop interacting with the page and contact your bank or payment provider right away via the official app or helpline on your card. Share the payment reference, save screenshots, and ask about securing your card or account. In India, you can also report on 1930 or cybercrime.gov.in.',
            hi: 'शांत रहें और खुद को दोष देने के बजाय जल्दी कदम उठाएं। उस पेज से बाहर आएं और आधिकारिक ऐप या कार्ड के हेल्पलाइन नंबर से तुरंत अपने बैंक/पेमेंट प्रदाता से संपर्क करें। भुगतान रेफरेंस और स्क्रीनशॉट संभालकर रखें। भारत में आप 1930 या cybercrime.gov.in पर भी रिपोर्ट कर सकते हैं।',
          },
          options: [topicOption('recovery')],
        },
      };
  }
}

// ---------- Main turn processor ----------

export function handleUserSelection(
  option: ChatOption,
  session: ChatSession,
): { session: ChatSession; reply: BotReply } {
  if (option.kind === 'path') {
    return startPath(option.value as Exclude<ChatPath, 'menu'>, session);
  }
  if (option.kind === 'received_action') {
    return buildReceivedReply(
      option.value as ReceivedAction,
      session.receivedChannel,
      session,
    );
  }
  if (option.kind === 'link_outcome') {
    return buildLinkReply(option.value as LinkOutcome, session);
  }
  if (option.kind === 'topic') {
    return buildLearnReply(option.value as LearnTopic, session);
  }
  return startPath('learn', session);
}

function buildLearnReply(
  topic: LearnTopic,
  session: ChatSession,
): { session: ChatSession; reply: BotReply } {
  const alreadyAsked = session.topicsAsked.includes(topic);
  const topicsAsked = alreadyAsked
    ? session.topicsAsked
    : [...session.topicsAsked, topic];
  const next: ChatSession = {
    ...session,
    path: 'learn',
    lastTopic: topic,
    topicsAsked,
    lastResponseKey: `topic_${topic}`,
    turnCount: session.turnCount + 1,
  };
  const info = TOPIC_CONTENT[topic];

  return {
    session: next,
    reply: {
      key: `topic_${topic}`,
      text: info.text,
      followUp: alreadyAsked ? undefined : info.followUp,
      options: pickFollowUpTopics(topicsAsked, topic),
    },
  };
}

export function handleUserMessage(
  rawText: string,
  session: ChatSession,
): { session: ChatSession; reply: BotReply; isSensitive: boolean } {
  const text = rawText.trim();

  // 1. Sensitive details guard (works in every path; never repeats sensitive values).
  if (containsSensitiveDetails(text)) {
    return {
      isSensitive: true,
      session: {
        ...session,
        lastResponseKey: 'sensitive',
        turnCount: session.turnCount + 1,
      },
      reply: {
        key: 'sensitive',
        text: {
          en: 'Please don’t share real OTPs, PINs, passwords, or full card numbers here — I’ve hidden it and haven’t saved it. If you shared this with someone else, contact your bank through an official app or helpline right away and change affected passwords.',
          hi: 'कृपया यहाँ असली OTP, PIN, पासवर्ड या पूरा कार्ड नंबर न लिखें — मैंने इसे छिपा दिया है और सहेजा नहीं है। अगर आपने यह किसी अन्य व्यक्ति को बताया है, तो तुरंत आधिकारिक ऐप या हेल्पलाइन से अपने बैंक से संपर्क करें।',
        },
        options: session.path === 'menu' ? START_PATH_OPTIONS.slice(1) : [],
      },
    };
  }

  // Track channel if user mentions call vs message.
  const mentionedChannel: 'message' | 'call' | null =
    /\b(call|caller|phone|rang|spoke)\b|कॉल|फ़ोन/.test(text.toLowerCase())
      ? 'call'
      : /\b(sms|text|message|whatsapp|email|msg)\b|मैसेज|व्हाट्सएप|ईमेल/.test(
            text.toLowerCase(),
          )
        ? 'message'
        : session.receivedChannel;

  // 2. Context-aware handling inside Path 2 (Received a message or call).
  if (session.path === 'received') {
    const rxAction = detectReceivedAction(text);
    if (rxAction) {
      return {
        isSensitive: false,
        ...buildReceivedReply(rxAction, mentionedChannel, {
          ...session,
          receivedChannel: mentionedChannel,
        }),
      };
    }
    const topic = detectLearnTopic(text);
    if (topic) {
      const next = { ...session, receivedChannel: mentionedChannel };
      return { isSensitive: false, ...buildLearnReply(topic, next) };
    }
  }

  // 3. Context-aware handling inside Path 3 (Opened a suspicious link).
  if (session.path === 'link') {
    const outcome = detectLinkOutcome(text);
    if (outcome) {
      return { isSensitive: false, ...buildLinkReply(outcome, session) };
    }
    const topic = detectLearnTopic(text);
    if (topic) {
      return { isSensitive: false, ...buildLearnReply(topic, session) };
    }
  }

  // 4. Direct topic detection across Path 1 or starting menu.
  const learnTopic = detectLearnTopic(text);
  if (learnTopic) {
    return { isSensitive: false, ...buildLearnReply(learnTopic, session) };
  }

  // 5. Direct jump if user starts by describing an incident from the menu.
  const inferredLink = detectLinkOutcome(text);
  if (session.path === 'menu' && inferredLink && /\blink\b|लिंक/i.test(text)) {
    return { isSensitive: false, ...buildLinkReply(inferredLink, session) };
  }
  const inferredRx = detectReceivedAction(text);
  if (session.path === 'menu' && inferredRx) {
    return {
      isSensitive: false,
      ...buildReceivedReply(inferredRx, mentionedChannel, {
        ...session,
        receivedChannel: mentionedChannel,
      }),
    };
  }

  // 6. Clearly off-topic questions.
  if (isClearlyOffTopic(text)) {
    return {
      isSensitive: false,
      session: {
        ...session,
        lastResponseKey: 'off_topic',
        turnCount: session.turnCount + 1,
      },
      reply: {
        key: 'off_topic',
        text: {
          en: 'I can only help with scam safety — like fake messages, suspicious links, OTP/UPI rules, and what to do if you clicked or paid. Would you like to explore one of those instead?',
          hi: 'मैं केवल ठगी से सुरक्षा में मदद कर सकता हूँ — जैसे नकली मैसेज, संदिग्ध लिंक, OTP/UPI नियम, और भुगतान/क्लिक होने पर क्या करें। क्या आप इनमें से कोई विषय देखना चाहेंगे?',
        },
        options:
          session.path === 'menu'
            ? START_PATH_OPTIONS
            : [topicOption('otp_pin'), topicOption('upi_qr')],
      },
    };
  }

  // 7. Unclear or vague input.
  if (isUnclear(text)) {
    const clarifyOptions =
      session.path === 'received'
        ? RECEIVED_OPTIONS
        : session.path === 'link'
          ? LINK_OPTIONS
          : session.path === 'learn'
            ? [topicOption('phishing'), topicOption('otp_pin'), topicOption('upi_qr')]
            : START_PATH_OPTIONS;
    return {
      isSensitive: false,
      session: {
        ...session,
        lastResponseKey: 'unclear',
        turnCount: session.turnCount + 1,
      },
      reply: {
        key: 'unclear',
        text: {
          en:
            session.path === 'received'
              ? 'Could you clarify what happened with the message or call? Pick the closest option below.'
              : session.path === 'link'
                ? 'Could you tell me what happened after opening the link? Choose the closest option below.'
                : 'Could you share a little more about what you mean? You can ask a question or pick one of these options.',
          hi:
            session.path === 'received'
              ? 'क्या आप थोड़ा साफ बता सकते हैं कि मैसेज या कॉल के साथ क्या हुआ? नीचे से सही विकल्प चुनें।'
              : session.path === 'link'
                ? 'क्या आप बता सकते हैं कि लिंक खुलने के बाद क्या हुआ? नीचे से सही विकल्प चुनें।'
                : 'क्या आप थोड़ा और स्पष्ट बता सकते हैं? अपना सवाल लिखें या नीचे से एक विकल्प चुनें।',
        },
        options: clarifyOptions,
      },
    };
  }

  // 8. Non-generic contextual fallback asking to clarify.
  const fallbackOptions =
    session.path === 'received'
      ? RECEIVED_OPTIONS.slice(0, 3)
      : session.path === 'link'
        ? LINK_OPTIONS.slice(0, 3)
        : [topicOption('phishing'), topicOption('upi_qr'), topicOption('job_investment')];

  return {
    isSensitive: false,
    session: {
      ...session,
      lastResponseKey: 'clarify',
      turnCount: session.turnCount + 1,
    },
    reply: {
      key: 'clarify',
      text: {
        en: 'I’m not sure I caught that exact detail. Are you asking about a type of scam, a message/call you received, or a link you opened?',
        hi: 'मैं आपकी बात पूरी तरह समझ नहीं पाया। क्या आप किसी ठगी के प्रकार, किसी मिले हुए मैसेज/कॉल, या किसी खुले हुए लिंक के बारे में पूछ रहे हैं?',
      },
      options: fallbackOptions,
    },
  };
}

export type { Language };
