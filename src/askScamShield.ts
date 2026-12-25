/**
 * Local, rule-based FAQ helper for "Ask ScamShield".
 *
 * Uses zero network requests, APIs, or external services.
 * Answers stay short, plain-language, cautious (never claim certainty),
 * and adapt to the currently analysed message and selected language (EN/HI).
 */

import {
  CATEGORY_LABELS,
  CHECKLIST_ITEMS,
  RULE_TEXT,
  UI_TEXT,
  type Language,
} from './i18n.ts';
import type { ScanResult } from './scamDetector.ts';

export type ChatIntent =
  | 'why_risky'
  | 'otp_pin'
  | 'verify_sender'
  | 'next_steps'
  | 'links'
  | 'upi_payment'
  | 'already_acted'
  | 'category'
  | 'is_it_real'
  | 'sensitive_input'
  | 'fallback';

export interface SuggestedQuestion {
  id: Extract<
    ChatIntent,
    'why_risky' | 'otp_pin' | 'verify_sender' | 'next_steps'
  >;
  text: { en: string; hi: string };
}

export const SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'why_risky',
    text: {
      en: 'Why was this marked risky?',
      hi: 'इसे जोखिम भरा क्यों माना गया?',
    },
  },
  {
    id: 'otp_pin',
    text: {
      en: 'Why shouldn’t I share an OTP?',
      hi: 'OTP साझा क्यों नहीं करना चाहिए?',
    },
  },
  {
    id: 'verify_sender',
    text: {
      en: 'How can I verify the sender safely?',
      hi: 'भेजने वाले की सुरक्षित जांच कैसे करें?',
    },
  },
  {
    id: 'next_steps',
    text: {
      en: 'What should I do next?',
      hi: 'अब मुझे क्या करना चाहिए?',
    },
  },
];

export const CHAT_UI_TEXT = {
  en: {
    title: 'Ask ScamShield',
    badge: 'Local FAQ helper',
    intro:
      'Have a question about the message you just checked? Pick a prompt or type a short question.',
    placeholder: 'Ask a question (never type OTPs or passwords)…',
    sendBtn: 'Ask',
    clearBtn: 'Clear chat',
    emptyPrompt: 'Type a short question or choose one of the suggestions above.',
    youLabel: 'You',
    assistantLabel: 'ScamShield',
    footnote:
      'General safety guidance only — this local helper cannot confirm whether a message is genuine. Do not enter OTPs, PINs, passwords, or card numbers. No messages are sent anywhere.',
    inputAria: 'Ask a question about this message',
    logAria: 'Ask ScamShield conversation',
  },
  hi: {
    title: 'ScamShield से पूछें',
    badge: 'लोकल FAQ सहायक',
    intro:
      'अभी जांचे गए मैसेज के बारे में कोई सवाल है? नीचे से चुनें या छोटा सवाल लिखें।',
    placeholder: 'सवाल लिखें (OTP या पासवर्ड कभी न लिखें)…',
    sendBtn: 'पूछें',
    clearBtn: 'चैट साफ़ करें',
    emptyPrompt: 'एक छोटा सवाल लिखें या ऊपर दिए गए सुझावों में से चुनें।',
    youLabel: 'आप',
    assistantLabel: 'ScamShield',
    footnote:
      'केवल सामान्य सुरक्षा सलाह — यह लोकल सहायक यह पुष्टि नहीं कर सकता कि मैसेज असली है या नहीं। OTP, PIN, पासवर्ड या कार्ड नंबर न लिखें। कोई मैसेज कहीं नहीं भेजा जाता।',
    inputAria: 'इस मैसेज के बारे में सवाल पूछें',
    logAria: 'ScamShield बातचीत',
  },
} as const;

function looksLikeSensitiveInput(question: string): boolean {
  // Catch card-like sequences (13-19 digits with optional spaces/dashes).
  const digitsOnly = question.replace(/[\s-]/g, '');
  if (/\d{12,19}/.test(digitsOnly)) return true;

  // Catch users pasting an actual 4-8 digit OTP/PIN alongside words like "otp"/"pin"/"cvv"/"code".
  if (
    /\b(my otp is|otp is|pin is|password is|cvv is|code is|ओटीपी है|पिन है)\b/i.test(
      question,
    ) ||
    (/\b(otp|pin|cvv|passcode)\b/i.test(question) && /\b\d{4,8}\b/.test(question))
  ) {
    return true;
  }

  return false;
}

export function detectChatIntent(rawQuestion: string): ChatIntent {
  const q = rawQuestion.trim().toLowerCase();

  if (looksLikeSensitiveInput(q)) return 'sensitive_input';

  if (
    /\b(already (clicked|paid|sent|shared|replied|opened)|i clicked|i paid|i sent|i shared|gave my otp|sent money)\b/.test(
      q,
    ) ||
    /क्लिक कर दिया|पैसे भेज दिए|ओटीपी दे दिया|शेयर कर दिया|बता दिया|जवाब दे दिया/.test(
      q,
    )
  ) {
    return 'already_acted';
  }

  if (
    /\b(otp|pin|cvv|password|passcode|secret code|mpin)\b/.test(q) ||
    /ओटीपी|पिन|पासवर्ड|सीवीवी|गुप्त कोड/.test(q)
  ) {
    return 'otp_pin';
  }

  if (
    /\b(verify|confirm|real sender|legit|check sender|trust|call back|official)\b/.test(
      q,
    ) ||
    /पुष्टि|जांच कैसे|असली भेजने|सही जांच|आधिकारिक/.test(q)
  ) {
    return 'verify_sender';
  }

  if (
    /\b(is (it|this)( .{0,18})?(real|fake|safe|scam|genuine|legit|fraud)|definitely|guarantee|sure|proof|100%)\b/.test(
      q,
    ) ||
    /क्या यह असली|क्या यह नकली|क्या यह सुरक्षित|पक्का|गारंटी|सच में|वाकई/.test(q)
  ) {
    return 'is_it_real';
  }

  if (
    /\b(why|risk|risky|score|flag|flagged|reason|warning|high|medium|low)\b/.test(
      q,
    ) ||
    /क्यों|जोखिम|स्कोर|चेतावनी|कारण|खतरनाक/.test(q)
  ) {
    return 'why_risky';
  }

  if (
    /\b(next|what should i do|what do i do|how to stay safe|action|advice|tip|help)\b/.test(
      q,
    ) ||
    /अब क्या|आगे क्या|क्या करूं|क्या करना|सलाह|मदद/.test(q)
  ) {
    return 'next_steps';
  }

  if (
    /\b(link|url|website|click|bit\.ly|short link)\b/.test(q) ||
    /लिंक|वेबसाइट|क्लिक/.test(q)
  ) {
    return 'links';
  }

  if (
    /\b(upi|pay|payment|fee|money|refund|prize|cashback|collect|receive)\b/.test(
      q,
    ) ||
    /यूपीआई|भुगतान|फीस|पैसे|रिफंड|इनाम|कैशबैक/.test(q)
  ) {
    return 'upi_payment';
  }

  if (
    /\b(category|type|kind of message|what kind)\b/.test(q) ||
    /प्रकार|कैटेगरी|किस तरह/.test(q)
  ) {
    return 'category';
  }

  return 'fallback';
}

export function buildChatAnswer(
  intent: ChatIntent,
  result: ScanResult,
  lang: Language,
): string {
  const signalIds = new Set(result.signals.map((s) => s.id));
  const categoryName = CATEGORY_LABELS[result.category][lang];
  const topReasons = result.signals
    .slice(0, 3)
    .map((s) => RULE_TEXT[s.id]?.label[lang] ?? s.label);
  const t = UI_TEXT[lang];
  const levelLabel =
    result.level === 'high'
      ? t.riskHighBadge
      : result.level === 'medium'
        ? t.riskMediumBadge
        : t.riskLowBadge;

  if (lang === 'hi') {
    switch (intent) {
      case 'sensitive_input':
        return 'कृपया यहाँ या किसी भी मैसेज में OTP, PIN, पासवर्ड या कार्ड नंबर न लिखें। मैंने आपका कोड सुरक्षित नहीं रखा है। असली बैंक या सहायक कभी ये विवरण चैट में नहीं मांगते।';
      case 'why_risky':
        if (result.signals.length === 0) {
          return `इस मैसेज को ${levelLabel} (${result.score}/100) दिया गया क्योंकि हमारे स्थानीय नियमों को कोई आम चेतावनी संकेत नहीं मिला। फिर भी यह गारंटी नहीं है कि मैसेज असली है — अचानक भुगतान अनुरोध हमेशा अलग से जांचें।`;
        }
        return `इसे ${levelLabel} (${result.score}/100) और “${categoryName}” इसलिए दिखाया गया क्योंकि इसमें ${result.signals.length} संभावित चेतावनी संकेत मिले: ${topReasons.join('; ')}। यह केवल संकेत हैं, पक्का प्रमाण नहीं।`;
      case 'otp_pin': {
        const mentioned =
          signalIds.has('otp-request') || signalIds.has('sensitive-info');
        const note = mentioned
          ? 'इस मैसेज में गुप्त कोड या खाते की जानकारी की मांग दिखी।'
          : result.isRoutineOtp
            ? 'यह सामान्य OTP सूचना लगती है — साझा न करने की चेतावनी का पालन करें।'
            : 'भले ही इस मैसेज में OTP नहीं मांगा गया हो, फिर भी सावधान रहना जरूरी है।';
        return `${note} OTP, UPI PIN या पासवर्ड किसी के साथ साझा करने से वह आपके खाते में लॉग इन कर सकता है या पैसे ट्रांसफर कर सकता है। असली बैंक इन्हें मैसेज में कभी नहीं मांगते।`;
      }
      case 'verify_sender': {
        if (result.category === 'account_warning' || result.category === 'impersonation') {
          return 'मैसेज के लिंक या नंबर का उपयोग न करें। अपना आधिकारिक बैंक/पेमेंट ऐप सीधे खोलें या कार्ड के पीछे छपे हेल्पलाइन नंबर पर कॉल करें।';
        }
        if (result.category === 'delivery_fee') {
          return 'सीधे वही शॉपिंग या कूरियर ऐप खोलें जहाँ से आपने ऑर्डर किया था और वहीं ट्रैकिंग या भुगतान स्थिति जांचें।';
        }
        if (result.category === 'prize_refund') {
          return 'अपने आधिकारिक ऐप की ऑर्डर हिस्ट्री या लेन-देन सूची देखें। असली रिफंड पाने के लिए कोई फीस या PIN नहीं डालना पड़ता।';
        }
        return 'मैसेज के भीतर दिए गए नंबर या लिंक के बजाय, उस व्यक्ति या संस्था के पहले से सहेजे गए नंबर या आधिकारिक ऐप से सीधे संपर्क करके पुष्टि करें।';
      }
      case 'next_steps': {
        const mainStep =
          result.level === 'high'
            ? t.nextHigh
            : result.level === 'medium'
              ? t.nextMedium
              : t.nextLow;
        const firstCheck = result.checklistIds[0]
          ? CHECKLIST_ITEMS[result.checklistIds[0]]?.text.hi
          : '';
        return firstCheck ? `${mainStep} अगला आसान कदम: ${firstCheck}` : mainStep;
      }
      case 'links': {
        const hasLink =
          signalIds.has('suspicious-link') || signalIds.has('generic-link');
        return hasLink
          ? 'इस मैसेज में एक लिंक मिला है। छोटे या अनजान लिंक असली वेबसाइट छिपाकर नकली लॉगिन/पेमेंट पेज खोल सकते हैं। लिंक खोलने के बजाय सीधे आधिकारिक ऐप खोलें।'
          : 'हमारे नियम को इस मैसेज में कोई लिंक नहीं मिला, लेकिन किसी भी अनजान वेब पते को खोलने से पहले सावधान रहें।';
      }
      case 'upi_payment': {
        const hasUpiOrFee =
          signalIds.has('unfamiliar-upi-or-account') ||
          signalIds.has('unexpected-payment') ||
          signalIds.has('prize-refund-parcel-claim');
        return hasUpiOrFee
          ? 'इस मैसेज में भुगतान, फीस या UPI से जुड़ा संकेत मिला। याद रखें: पैसे पाने के लिए कभी फीस देने, रिक्वेस्ट अप्रूव करने या UPI PIN डालने की जरूरत नहीं होती।'
          : 'जब भी कोई अचानक पैसे भेजने को कहे, भेजने वाले की UPI ID या खाता विवरण की पुष्टि कॉल या आधिकारिक ऐप से पहले कर लें।';
      }
      case 'already_acted':
        return 'घबराएं नहीं और जल्दी कदम उठाएं: अपने बैंक या पेमेंट ऐप के आधिकारिक नंबर पर तुरंत संपर्क करें, पासवर्ड/PIN बदलें और हाल के लेन-देन जांचें। यह टूल कहीं कोई मैसेज नहीं भेजता या कॉल नहीं करता।';
      case 'category':
        return `यह मैसेज स्थानीय नियमों के अनुसार “${categoryName}” जैसा दिखता है (${levelLabel}, ${result.score}/100)। यह एक संभावित वर्गीकरण है, अंतिम निर्णय नहीं।`;
      case 'is_it_real':
        return 'ScamShield यह पुष्टि नहीं कर सकता कि कोई मैसेज असली है या नकली। यह केवल सामान्य सुरक्षा सलाह और संभावित चेतावनी संकेत दिखाता है — हमेशा आधिकारिक ऐप या भरोसेमंद नंबर से जांच करें।';
      default:
        return 'मैं सामान्य सुरक्षा सलाह दे सकता हूँ — जैसे: इसे जोखिम भरा क्यों माना गया, OTP क्यों न साझा करें, लिंक सुरक्षित हैं या नहीं, भेजने वाले की जांच कैसे करें, या अब क्या करें।';
    }
  }

  switch (intent) {
    case 'sensitive_input':
      return 'Please do not enter OTPs, PINs, passwords, or card numbers here or in any message. I have not stored any code. Real banks and helpers never ask for these inside a chat.';
    case 'why_risky':
      if (result.signals.length === 0) {
        return `This was scored ${levelLabel} (${result.score}/100) because our local rules did not spot common warning phrases. That does not guarantee it is genuine — always double-check unexpected payment requests.`;
      }
      return `It received ${levelLabel} (${result.score}/100) under “${categoryName}” because ${result.signals.length} possible warning ${result.signals.length === 1 ? 'sign was' : 'signs were'} spotted: ${topReasons.join('; ')}. These are warning signs, not proof.`;
    case 'otp_pin': {
      const mentioned =
        signalIds.has('otp-request') || signalIds.has('sensitive-info');
      const lead = mentioned
        ? 'This message appears to ask for a secret code or account details.'
        : result.isRoutineOtp
          ? 'This looks like a routine OTP notification — do not share it, and ignore it if you did not request it.'
          : 'Even if this message did not ask for an OTP, it is a key safety rule.';
      return `${lead} An OTP, UPI PIN, or password can let someone log into your account or approve a real transfer. Genuine banks and payment apps do not ask for them by message.`;
    }
    case 'verify_sender': {
      if (result.category === 'account_warning' || result.category === 'impersonation') {
        return 'Skip the links and numbers inside the message. Open your official bank or payment app directly, or call the helpline printed on the back of your card.';
      }
      if (result.category === 'delivery_fee') {
        return 'Open the shopping or courier app you ordered from directly and check your tracking status there instead of using the message link.';
      }
      if (result.category === 'prize_refund') {
        return 'Check your order history inside the official app. Real refunds do not require paying a fee or entering a PIN to receive money.';
      }
      return 'Instead of using contact details in the message, confirm with the sender using a saved phone number you already trust or your official payment app.';
    }
    case 'next_steps': {
      const mainStep =
        result.level === 'high'
          ? t.nextHigh
          : result.level === 'medium'
            ? t.nextMedium
            : t.nextLow;
      const firstCheck = result.checklistIds[0]
        ? CHECKLIST_ITEMS[result.checklistIds[0]]?.text.en
        : '';
      return firstCheck ? `${mainStep} Quick check: ${firstCheck}` : mainStep;
    }
    case 'links': {
      const hasLink =
        signalIds.has('suspicious-link') || signalIds.has('generic-link');
      return hasLink
        ? 'This message includes a link. Shortened or unexpected links can hide fake login or payment pages — open the official app or website directly instead.'
        : 'Our local check did not find a link in this message, though you should still stay cautious with any unexpected web address.';
    }
    case 'upi_payment': {
      const hasUpiOrFee =
        signalIds.has('unfamiliar-upi-or-account') ||
        signalIds.has('unexpected-payment') ||
        signalIds.has('prize-refund-parcel-claim');
      return hasUpiOrFee
        ? 'This message mentions a payment, fee, or UPI request. Remember: you never need to pay a fee, approve a collect request, or enter a UPI PIN to receive money.'
        : 'Whenever someone asks for money unexpectedly, confirm the UPI ID or account details via a separate, trusted call or inside your official app.';
    }
    case 'already_acted':
      return 'Stay calm and act promptly: contact your bank or payment app using its official helpline or in-app support, change your password/PIN if shared, and review recent transactions. This tool cannot contact anyone for you.';
    case 'category':
      return `Based on local rules, this looks closest to “${categoryName}” (${levelLabel}, ${result.score}/100). It is an approximate grouping, not a final verdict.`;
    case 'is_it_real':
      return 'ScamShield cannot confirm whether a message is genuine or fake. It only points out possible warning signs as general safety guidance — always verify directly in the official app or with a trusted contact.';
    default:
      return 'I can help with general safety questions about this message, such as why it was flagged, why not to share an OTP, how to verify the sender, link or UPI safety, or what to do next.';
  }
}
