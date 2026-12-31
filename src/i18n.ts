export type Language = 'en' | 'hi';

export type MessageCategory =
  | 'account_warning'
  | 'delivery_fee'
  | 'prize_refund'
  | 'payment_request'
  | 'impersonation'
  | 'general_payment';

export type SimulatorActionId = 'pay' | 'share_otp' | 'reply' | 'verify_first';

export type RiskLevel = 'low' | 'medium' | 'high';

export interface LocalizedText {
  en: string;
  hi: string;
}

export interface RuleTranslation {
  label: LocalizedText;
  explanation: LocalizedText;
}

export const RULE_TEXT: Record<string, RuleTranslation> = {
  'otp-request': {
    label: {
      en: 'Asks you to share, send, or enter an OTP or code',
      hi: 'OTP या कोड साझा करने, भेजने या दर्ज करने को कहता है',
    },
    explanation: {
      en: 'Real banks and payment apps warn you not to share OTPs. Asking you to reply with, read out, or enter an OTP is a strong warning sign.',
      hi: 'असली बैंक और पेमेंट ऐप OTP साझा न करने की चेतावनी देते हैं। OTP बताने, भेजने या दर्ज करने की मांग एक मजबूत चेतावनी संकेत है।',
    },
  },
  'app-install': {
    label: {
      en: 'Asks to install a remote-access or unknown app',
      hi: 'रिमोट-एक्सेस या अनजान ऐप इंस्टॉल करने को कहता है',
    },
    explanation: {
      en: 'Apps like AnyDesk, TeamViewer, or unknown APKs can let someone view or control your device and see your OTPs.',
      hi: 'AnyDesk, TeamViewer या अनजान APK ऐप किसी और को आपकी स्क्रीन देखने या नियंत्रित करने और OTP देखने की अनुमति दे सकते हैं।',
    },
  },
  'sensitive-info': {
    label: {
      en: 'Asks for PINs, passwords, CVV, or account details',
      hi: 'PIN, पासवर्ड, CVV या खाते की जानकारी मांगता है',
    },
    explanation: {
      en: 'Genuine banks and payment apps do not ask you to share secret PINs, passwords, or account details inside a message.',
      hi: 'असली बैंक और पेमेंट ऐप कभी भी मैसेज में PIN, पासवर्ड या बैंक विवरण नहीं मांगते।',
    },
  },
  'unfamiliar-upi-or-account': {
    label: {
      en: 'Mentions a UPI ID or asks to pay a specific account',
      hi: 'किसी अनजान UPI ID या खाते में भुगतान के लिए कहता है',
    },
    explanation: {
      en: 'Always confirm an unfamiliar UPI handle or bank account outside the message before sending money.',
      hi: 'पैसे भेजने से पहले किसी भी अनजान UPI ID या बैंक खाते की पुष्टि मैसेज के बाहर से करें।',
    },
  },
  'unexpected-payment': {
    label: {
      en: 'Requests an unexpected payment or transfer',
      hi: 'अचानक भुगतान या पैसे ट्रांसफर करने की मांग करता है',
    },
    explanation: {
      en: 'Be cautious when a message asks you to pay a fee, clear overdue dues, or approve a collect request you did not expect.',
      hi: 'जब कोई मैसेज अचानक फीस भरने, बकाया चुकाने या अनजान पेमेंट रिक्वेस्ट अप्रूव करने को कहे तो सावधान रहें।',
    },
  },
  'hard-to-reverse-payment': {
    label: {
      en: 'Asks for gift cards, crypto, or wire transfers',
      hi: 'गिफ्ट कार्ड, क्रिप्टो या वायर ट्रांसफर की मांग करता है',
    },
    explanation: {
      en: 'These payment methods are very hard to recover if something goes wrong, so scammers ask for them often.',
      hi: 'इन तरीकों से भेजे गए पैसे वापस पाना बहुत मुश्किल होता है, इसलिए ठगी में इनका इस्तेमाल अक्सर होता है।',
    },
  },
  'suspicious-link': {
    label: {
      en: 'Includes a shortened or suspicious link',
      hi: 'छोटा (shortened) या संदिग्ध लिंक शामिल है',
    },
    explanation: {
      en: 'Short links, raw IP addresses, or links with words like “verify” or “kyc” can hide where a page actually takes you.',
      hi: 'छोटे लिंक, नंबर वाले लिंक या “verify/kyc” जैसे शब्दों वाले लिंक असली वेबसाइट को छिपा सकते हैं।',
    },
  },
  'generic-link': {
    label: {
      en: 'Includes a link to click',
      hi: 'क्लिक करने के लिए एक लिंक दिया है',
    },
    explanation: {
      en: 'Opening unexpected links from payment messages can be risky. Open the official app or website directly instead.',
      hi: 'अचानक आए पेमेंट मैसेज के लिंक खोलना जोखिम भरा हो सकता है। सीधे आधिकारिक ऐप या वेबसाइट खोलें।',
    },
  },
  'urgency-or-threat': {
    label: {
      en: 'Uses urgent pressure or threats',
      hi: 'तुरंत कार्रवाई का दबाव या धमकी देता है',
    },
    explanation: {
      en: 'Strong time pressure and threats push people to act fast before checking. Legitimate services give you time to review.',
      hi: 'समय की कमी और धमकियां लोगों को बिना सोचे-समझे कदम उठाने पर मजबूर करती हैं। असली सेवाएं जांचने का समय देती हैं।',
    },
  },
  'account-blocking-claim': {
    label: {
      en: 'Claims your account or KYC will be blocked',
      hi: 'खाता या KYC बंद होने का दावा करता है',
    },
    explanation: {
      en: 'Warnings about blocked, frozen, or expired accounts are frequently used to create fear and push you into clicking.',
      hi: 'खाता ब्लॉक, फ्रीज या KYC खत्म होने की चेतावनी अक्सर डर पैदा कर के लिंक पर क्लिक कराने के लिए दी जाती है।',
    },
  },
  'prize-refund-parcel-claim': {
    label: {
      en: 'Claims a surprise prize, refund, or parcel fee',
      hi: 'इनाम, रिफंड या पार्सल फीस का दावा करता है',
    },
    explanation: {
      en: 'Unexpected winnings, cashback refunds, tax refunds, or small delivery fees are common hooks in payment scams.',
      hi: 'अचानक इनाम, कैशबैक रिफंड या छोटी डिलीवरी फीस जैसे दावे अक्सर ठगी की शुरुआत के लिए इस्तेमाल किए जाते हैं।',
    },
  },
  'secrecy': {
    label: {
      en: 'Asks you to keep the message secret',
      hi: 'इस मैसेज को गुप्त रखने के लिए कहता है',
    },
    explanation: {
      en: 'Being told not to tell anyone is a warning sign that someone may be trying to stop you from getting a second opinion.',
      hi: 'किसी को न बताने की बात कहना इस बात का संकेत हो सकता है कि सामने वाला आपकी मदद रोकना चाहता है।',
    },
  },
  'unofficial-contact': {
    label: {
      en: 'Asks to continue on an unofficial chat or number',
      hi: 'अनौपचारिक नंबर या चैट ऐप पर बात करने को कहता है',
    },
    explanation: {
      en: 'Moving a payment chat to personal WhatsApp, Telegram, or an unknown phone number makes verification harder.',
      hi: 'भुगतान से जुड़ी बात को निजी WhatsApp, Telegram या अनजान नंबर पर ले जाना असली पहचान जांचना कठिन बनाता है।',
    },
  },
  'impersonation-claim': {
    label: {
      en: 'Mentions a bank, courier, or official team',
      hi: 'बैंक, कूरियर या सरकारी टीम के नाम का जिक्र करता है',
    },
    explanation: {
      en: 'Scammers often borrow trusted names like banks, government offices, or delivery firms. Always verify in the official app.',
      hi: 'ठग अक्सर बैंक, सरकारी विभाग या डिलीवरी कंपनियों के नाम का उपयोग करते हैं। हमेशा आधिकारिक ऐप से जांच करें।',
    },
  },
};

export const CATEGORY_LABELS: Record<MessageCategory, LocalizedText> = {
  account_warning: {
    en: 'Account warning',
    hi: 'खाता चेतावनी',
  },
  delivery_fee: {
    en: 'Delivery fee',
    hi: 'डिलीवरी / पार्सल फीस',
  },
  prize_refund: {
    en: 'Fake prize or refund',
    hi: 'नकली इनाम या रिफंड',
  },
  payment_request: {
    en: 'Payment request',
    hi: 'भुगतान अनुरोध',
  },
  impersonation: {
    en: 'Impersonation attempt',
    hi: 'फर्जी पहचान (इम्पर्सनेशन)',
  },
  general_payment: {
    en: 'Everyday payment message',
    hi: 'सामान्य भुगतान मैसेज',
  },
};

export const CHECKLIST_ITEMS: Record<
  string,
  { id: string; text: LocalizedText }
> = {
  no_otp_pin: {
    id: 'no_otp_pin',
    text: {
      en: 'Do not share any OTP, UPI PIN, password, or CVV.',
      hi: 'किसी को भी OTP, UPI PIN, पासवर्ड या CVV न बताएं।',
    },
  },
  no_links: {
    id: 'no_links',
    text: {
      en: 'Do not open shortened or unexpected links in the message.',
      hi: 'मैसेज में दिए गए छोटे या अनजान लिंक न खोलें।',
    },
  },
  no_pay_to_receive: {
    id: 'no_pay_to_receive',
    text: {
      en: 'Never pay a fee or approve a request just to receive money.',
      hi: 'पैसे पाने के लिए कभी फीस न भरें और न ही पेमेंट रिक्वेस्ट अप्रूव करें।',
    },
  },
  verify_upi: {
    id: 'verify_upi',
    text: {
      en: 'Confirm any unfamiliar UPI ID or bank account via a trusted call.',
      hi: 'किसी अनजान UPI ID या बैंक खाते की पुष्टि भरोसेमंद नंबर पर कॉल करके करें।',
    },
  },
  verify_official: {
    id: 'verify_official',
    text: {
      en: 'Verify alerts directly inside the official app, website, or phone number.',
      hi: 'अलर्ट की जांच सीधे आधिकारिक ऐप, वेबसाइट या बैंक के असली नंबर से करें।',
    },
  },
  pause_urgency: {
    id: 'pause_urgency',
    text: {
      en: 'Take a pause — do not rush just because a message sets a countdown.',
      hi: 'थोड़ा रुकें — सिर्फ समय सीमा की धमकी के कारण जल्दबाजी न करें।',
    },
  },
  no_secret: {
    id: 'no_secret',
    text: {
      en: 'Check with a trusted friend or family member before replying.',
      hi: 'जवाब देने से पहले किसी भरोसेमंद दोस्त या परिवार के सदस्य से पूछें।',
    },
  },
  block_report: {
    id: 'block_report',
    text: {
      en: 'Consider blocking and reporting the sender as spam if it looks suspicious.',
      hi: 'अगर मैसेज संदिग्ध लगे तो भेजने वाले को ब्लॉक और स्पैम रिपोर्ट करें।',
    },
  },
  confirm_sender: {
    id: 'confirm_sender',
    text: {
      en: 'Confirm with the sender if you were not expecting this payment note.',
      hi: 'अगर आपको इस मैसेज की उम्मीद नहीं थी, तो भेजने वाले से पुष्टि कर लें।',
    },
  },
};

export interface SimulatorScenario {
  id: SimulatorActionId;
  label: LocalizedText;
  isSaferChoice: boolean;
  tone: 'danger' | 'caution' | 'safe';
  outcomeTitle: LocalizedText;
  outcomeText: LocalizedText;
  tip: LocalizedText;
}

export const SIMULATOR_SCENARIOS: Record<
  SimulatorActionId,
  SimulatorScenario
> = {
  pay: {
    id: 'pay',
    label: { en: 'Pay', hi: 'भुगतान करें' },
    isSaferChoice: false,
    tone: 'danger',
    outcomeTitle: {
      en: 'Fictional example: Money could be lost quickly',
      hi: 'काल्पनिक उदाहरण: पैसे तुरंत वापस मिलना मुश्किल हो सकता है',
    },
    outcomeText: {
      en: 'In a typical scam simulation, paying a small “fee” or sending money to an unverified UPI ID often leads to an immediate debit — and scammers may ask for a second, larger payment to “release” the first one.',
      hi: 'एक सामान्य ठगी के काल्पनिक उदाहरण में, छोटी “फीस” भरने या अनजान UPI ID पर पैसे भेजने से पैसा तुरंत कट सकता है — और फिर ठग पहले पैसे “वापस” करने के नाम पर और पैसे मांग सकते हैं।',
    },
    tip: {
      en: 'Safer choice: Pause and choose “Verify first” before sending anything.',
      hi: 'सुरक्षित विकल्प: कुछ भी भेजने से पहले रुकें और “पहले जांच करें” चुनें।',
    },
  },
  share_otp: {
    id: 'share_otp',
    label: { en: 'Share an OTP', hi: 'OTP साझा करें' },
    isSaferChoice: false,
    tone: 'danger',
    outcomeTitle: {
      en: 'Fictional example: Unauthorized account access',
      hi: 'काल्पनिक उदाहरण: खाते का गलत इस्तेमाल हो सकता है',
    },
    outcomeText: {
      en: 'In this fictional scenario, sharing a one-time code or PIN could let someone approve a real transfer or take over your account login within seconds — even if they promised it was only for verification.',
      hi: 'इस काल्पनिक स्थिति में, OTP या PIN बताने से सामने वाला कुछ ही सेकंड में असली ट्रांसफर अप्रूव कर सकता है या आपके खाते में लॉग इन कर सकता है, भले ही उसने इसे केवल जांच के लिए कहा हो।',
    },
    tip: {
      en: 'Safer choice: Never share OTPs or PINs — verify inside your official app.',
      hi: 'सुरक्षित विकल्प: OTP या PIN कभी साझा न करें — आधिकारिक ऐप में जांच करें।',
    },
  },
  reply: {
    id: 'reply',
    label: { en: 'Reply', hi: 'जवाब दें' },
    isSaferChoice: false,
    tone: 'caution',
    outcomeTitle: {
      en: 'Fictional example: More pressure and follow-up messages',
      hi: 'काल्पनिक उदाहरण: और ज्यादा दबाव व संदेश आ सकते हैं',
    },
    outcomeText: {
      en: 'In this fictional example, replying confirms your number is active. A scammer might respond with urgent follow-ups, call from a spoofed number, or send another link to push you toward acting quickly.',
      hi: 'इस काल्पनिक उदाहरण में, जवाब देने से पता चलता है कि आपका नंबर सक्रिय है। इसके बाद लगातार दबाव वाले मैसेज, अनजान कॉल या दूसरे संदिग्ध लिंक आ सकते हैं।',
    },
    tip: {
      en: 'Safer choice: Avoid replying in the thread and verify through an official channel.',
      hi: 'सुरक्षित विकल्प: इस चैट में जवाब न दें और आधिकारिक माध्यम से जांच करें।',
    },
  },
  verify_first: {
    id: 'verify_first',
    label: { en: 'Verify first', hi: 'पहले जांच करें' },
    isSaferChoice: true,
    tone: 'safe',
    outcomeTitle: {
      en: 'Safer choice: You stay in control',
      hi: 'सुरक्षित विकल्प: नियंत्रण आपके हाथ में रहता है',
    },
    outcomeText: {
      en: 'In this fictional example, you close the message without tapping links or paying. You open your official bank, courier, or payment app directly — and spot immediately whether any real alert exists.',
      hi: 'इस काल्पनिक उदाहरण में, आप बिना लिंक खोले या पैसे भेजे मैसेज बंद करते हैं। आप सीधे अपने बैंक, कूरियर या पेमेंट ऐप को खोलकर देखते हैं कि कोई असली अलर्ट है या नहीं।',
    },
    tip: {
      en: 'Great move: Checking independently protects your money and account details.',
      hi: 'बढ़िया कदम: अलग से जांच करने से आपके पैसे और खाते की जानकारी सुरक्षित रहती है।',
    },
  },
};

export interface SaferComparisonContent {
  riskyExample: LocalizedText;
  saferSenderExample: LocalizedText;
  saferReplyExample: LocalizedText;
}

export const SAFER_COMPARISONS: Record<
  MessageCategory,
  SaferComparisonContent
> = {
  account_warning: {
    riskyExample: {
      en: '“Your account is blocked in 2 hours. Click this short link and share your OTP.”',
      hi: '“आपका खाता 2 घंटे में बंद हो जाएगा। इस छोटे लिंक पर क्लिक कर OTP बताएं।”',
    },
    saferSenderExample: {
      en: 'Example of how an official alert usually sounds: “A security reminder is available. Please open your official bank app to review your KYC status. We never ask for OTPs or PINs by text.”',
      hi: 'आधिकारिक अलर्ट आमतौर पर ऐसा दिखता है: “एक सुरक्षा सूचना उपलब्ध है। कृपया अपना आधिकारिक बैंक ऐप खोलकर KYC स्थिति जांचें। हम मैसेज में OTP या PIN नहीं मांगते।”',
    },
    saferReplyExample: {
      en: 'Safer response (no reply needed): Close the message and check status directly inside the official bank app.',
      hi: 'सुरक्षित कदम (जवाब देना जरूरी नहीं): मैसेज बंद करें और सीधे आधिकारिक बैंक ऐप में स्थिति जांचें।',
    },
  },
  delivery_fee: {
    riskyExample: {
      en: '“Parcel held — pay a small redelivery fee on this unfamiliar link today.”',
      hi: '“पार्सल रुका हुआ है — आज ही इस अनजान लिंक पर छोटी डिलीवरी फीस भरें।”',
    },
    saferSenderExample: {
      en: 'Example of a safer delivery notice: “Delivery update for your order. Open the shopping or courier app you ordered from to view tracking details — no surprise link needed.”',
      hi: 'सुरक्षित डिलीवरी सूचना का उदाहरण: “आपके ऑर्डर का अपडेट उपलब्ध है। ट्रैकिंग देखने के लिए सीधे वही शॉपिंग या कूरियर ऐप खोलें जहाँ से ऑर्डर किया था।”',
    },
    saferReplyExample: {
      en: 'Safer response: Check your tracking number directly in the official courier app before paying anything.',
      hi: 'सुरक्षित कदम: किसी भी भुगतान से पहले आधिकारिक कूरियर ऐप में अपना ट्रैकिंग नंबर जांचें।',
    },
  },
  prize_refund: {
    riskyExample: {
      en: '“You won a surprise refund! Send ₹1 or enter your UPI PIN to receive it.”',
      hi: '“आपको अचानक रिफंड मिला है! पैसे पाने के लिए ₹1 भेजें या UPI PIN डालें।”',
    },
    saferSenderExample: {
      en: 'Example of how real refunds work: “Your refund of $20 has been sent to your original payment method. You do not need to pay a fee or enter a PIN to receive it.”',
      hi: 'असली रिफंड ऐसे काम करता है: “आपका रिफंड आपके पुराने पेमेंट माध्यम में भेज दिया गया है। पैसे प्राप्त करने के लिए फीस देने या PIN डालने की जरूरत नहीं होती।”',
    },
    saferReplyExample: {
      en: 'Safer response: Ignore the claim and check your official order history for any real refund.',
      hi: 'सुरक्षित कदम: इस दावे को नजरअंदाज करें और असली रिफंड के लिए अपना ऑर्डर हिस्ट्री देखें।',
    },
  },
  payment_request: {
    riskyExample: {
      en: '“Urgent: Send money right now to this unfamiliar UPI ID or account.”',
      hi: '“तुरंत इस अनजान UPI ID या खाते में पैसे भेज दें।”',
    },
    saferSenderExample: {
      en: 'Example of a clearer request: “Hi, this is [Name]. When you have time, we split lunch at $20 — no rush, feel free to call me to double-check my UPI ID.”',
      hi: 'साफ और सुरक्षित अनुरोध का उदाहरण: “नमस्ते, मैं [नाम] बोल रहा हूँ। समय मिलने पर खाने के ₹200 भेज देना — जल्दी नहीं है, चाहो तो कॉल करके UPI ID कन्फर्म कर लेना।”',
    },
    saferReplyExample: {
      en: 'Safer response: “I will confirm this directly by calling your usual number / checking the official app before sending money.”',
      hi: 'सुरक्षित जवाब: “मैं पैसे भेजने से पहले आपके पुराने नंबर पर कॉल करके या आधिकारिक ऐप में देखकर पुष्टि करूँगा/करूँगी।”',
    },
  },
  impersonation: {
    riskyExample: {
      en: '“Bank support here — message us on WhatsApp and share your account details.”',
      hi: '“मैं बैंक सपोर्ट से बोल रहा हूँ — WhatsApp पर अपनी खाता जानकारी भेजें।”',
    },
    saferSenderExample: {
      en: 'Example of official support: “For account help, please use the Support section inside our official app or call the helpline printed on the back of your card.”',
      hi: 'आधिकारिक सपोर्ट का उदाहरण: “मदद के लिए कृपया हमारे आधिकारिक ऐप के Support सेक्शन का उपयोग करें या कार्ड के पीछे छपे हेल्पलाइन नंबर पर कॉल करें।”',
    },
    saferReplyExample: {
      en: 'Safer response: Do not continue the chat here. Contact official support through the app or website you trust.',
      hi: 'सुरक्षित कदम: इस चैट को आगे न बढ़ाएं। अपने भरोसेमंद ऐप या वेबसाइट से आधिकारिक सपोर्ट से संपर्क करें।',
    },
  },
  general_payment: {
    riskyExample: {
      en: '',
      hi: '',
    },
    saferSenderExample: {
      en: 'Good habit: Clear payment messages never rush you, never hide behind short links, and never ask for OTPs or PINs.',
      hi: 'अच्छी आदत: साफ भुगतान मैसेज कभी जल्दबाजी नहीं कराते, छोटे लिंक नहीं छिपाते और OTP या PIN नहीं मांगते।',
    },
    saferReplyExample: {
      en: 'If unsure: “Thanks — I’ll check inside my payment app and confirm directly with you.”',
      hi: 'अगर थोड़ा भी संदेह हो: “धन्यवाद — मैं अपने पेमेंट ऐप में देखकर आपसे सीधे पुष्टि कर लूँगा/लूँगी।”',
    },
  },
};

export interface LocalizedSample {
  id: string;
  label: LocalizedText;
  tag: LocalizedText;
  preview: LocalizedText;
  text: LocalizedText;
}

export const LOCALIZED_SAMPLES: LocalizedSample[] = [
  {
    id: 'parcel-fee-request',
    label: {
      en: 'Parcel fee payment request',
      hi: 'पार्सल फीस भुगतान अनुरोध',
    },
    tag: { en: 'SMS', hi: 'SMS' },
    preview: {
      en: 'Parcel held with a small redelivery fee and unfamiliar link',
      hi: 'पार्सल रुका होने का दावा, छोटी फीस और अनजान लिंक',
    },
    text: {
      en: 'Notice: Your parcel is held at our depot due to an unpaid $2.50 redelivery fee. To pay it, visit https://parcel-status.example/reschedule to avoid return tomorrow.',
      hi: 'सूचना: आपका पार्सल डिपो में रुका हुआ है क्योंकि डिलीवरी फीस ₹49 बकाया है। इसे भरने के लिए https://parcel-status.example/reschedule पर जाएं वरना पार्सल वापस चला जाएगा।',
    },
  },
  {
    id: 'urgent-account-block',
    label: {
      en: 'Urgent account-blocking message',
      hi: 'खाता बंद होने की तुरंत चेतावनी',
    },
    tag: { en: 'SMS', hi: 'SMS' },
    preview: {
      en: 'Account block threat in 2 hours, short link, and OTP request',
      hi: '2 घंटे में खाता बंद करने की धमकी, छोटा लिंक और OTP की मांग',
    },
    text: {
      en: 'URGENT: Your bank account will be blocked in 2 hours because KYC is expired. Verify now at http://bit.ly/kyc-update-now and enter your OTP to keep your account active.',
      hi: 'तुरंत ध्यान दें: KYC खत्म होने के कारण आपका बैंक खाता 2 घंटे में बंद कर दिया जाएगा। खाता चालू रखने के लिए http://bit.ly/kyc-update-now पर जाकर अभी अपना OTP दर्ज करें।',
    },
  },
  {
    id: 'normal-payment-confirmation',
    label: {
      en: 'Normal payment confirmation',
      hi: 'सामान्य भुगतान पुष्टि मैसेज',
    },
    tag: { en: 'Chat', hi: 'चैट' },
    preview: {
      en: 'Casual confirmation from a friend after splitting lunch',
      hi: 'दोस्त की ओर से खाने के पैसे भेजने की सामान्य सूचना',
    },
    text: {
      en: 'Hey! Just sent you $20 for lunch earlier. Let me know when you see it — no rush!',
      hi: 'अरे! दोपहर के खाने के ₹200 मैंने भेज दिए हैं। जब दिखे तो बता देना — कोई जल्दी नहीं है!',
    },
  },
  {
    id: 'suspicious-prize-refund',
    label: {
      en: 'Suspicious prize or refund message',
      hi: 'संदिग्ध इनाम या रिफंड मैसेज',
    },
    tag: { en: 'Payment app', hi: 'पेमेंट ऐप' },
    preview: {
      en: 'Unclaimed cashback refund asking for a UPI payment and PIN',
      hi: 'कैशबैक रिफंड के नाम पर अनजान UPI ID और PIN की मांग',
    },
    text: {
      en: 'Congratulations! You have an unclaimed cashback refund of $150. Send $1 to rewards.claim@okaxis and enter your UPI PIN to receive the reward immediately.',
      hi: 'बधाई हो! आपका ₹5000 का कैशबैक रिफंड बकाया है। इनाम तुरंत पाने के लिए rewards.claim@okaxis पर ₹1 भेजें और अपना UPI PIN डालें।',
    },
  },
];

export const UI_TEXT = {
  en: {
    brandTag: 'Payment safety assistant',
    onDeviceBadge: 'On-device check',
    checkMessageBtn: 'Check message',
    checkThisTextBtn: 'Check this text',
    skipToContent: 'Skip to main content',
    heroEyebrow: 'Private by design · No login or server needed',
    heroHeading: 'Something feels off? Take a closer look.',
    heroSubtitle:
      'Paste a suspicious SMS, WhatsApp, email, or payment request. DivyaDrishti looks for common warning signs—such as urgent pressure, suspicious links, unusual payment requests, or requests for sensitive details.',
    heroSubtitle2:
      'See which signs were found, understand why they might matter, and get practical guidance on what to do next. Take a moment to check before you reply, click a link, or send money.',
    heroPrimaryCta: 'Check a payment message',
    heroSecondaryCta: 'See example report',
    heroReassurance: 'Private on-device checks · English & Hindi',
    previewLabel: 'Example scan',
    previewTitle: 'Possible strong warning signs',
    previewSignsSuffix: 'warning signs spotted',
    howTitle: 'How it works',
    howSubtitle:
      'ScamShield checks message patterns locally in your browser and gives plain-language guidance — it does not move money or contact anyone.',
    step1Title: 'Paste or pick a message',
    step1Desc: 'Drop in any everyday payment message or load a sample text to test the flow quickly.',
    step2Title: 'Local pattern check',
    step2Desc: 'Built-in English and Hindi rules scan on your device for urgency, OTP asks, links, fees, and UPI IDs.',
    step3Title: 'Clear safety guidance',
    step3Desc: 'Review possible warning signs, a checklist, and a fictional “What if I reply?” simulator.',
    watchTitle: 'What we look out for',
    watchSubtitle: 'Common tricks used in suspicious payment messages.',
    pattern1Title: 'Secret code requests',
    pattern1Desc: 'Spots messages asking for OTPs, PINs, CVVs, or passwords.',
    pattern2Title: 'Fake urgency & threats',
    pattern2Desc: 'Flags countdowns warning your account will be locked today.',
    pattern3Title: 'Disguised web links',
    pattern3Desc: 'Catches shortened or unusual links leading to fake login pages.',
    pattern4Title: 'Pay-to-receive traps',
    pattern4Desc: 'Warns when someone asks for a fee or PIN just to send you money.',
    trackBadge: 'Track connection',
    trackHomeText:
      'ScamShield demonstrates suspicious transaction detection from everyday payment messages, which fits the Arrakis Pulse fraud-detection track.',
    trackCompactText:
      'Demonstrates suspicious transaction detection for everyday payment messages — aligned with the Arrakis Pulse fraud-detection track.',
    stepNavStart: 'Start',
    stepNavInput: 'Paste message',
    stepNavChecking: 'Checking…',
    stepNavResult: 'Risk report',
    backHome: 'Back to home',
    inputTitle: 'Check a payment message',
    inputSubtitle:
      'Paste the exact text you received (English or Hindi). Your original message is never rewritten.',
    editorLabel: 'Suspicious message text',
    pasteBtn: 'Paste from clipboard',
    placeholder:
      'Example: URGENT: Your account will be blocked in 2 hours because KYC expired. Click http://bit.ly/verify-now and share your OTP...',
    charSingular: 'character',
    charPlural: 'characters',
    kbdHint: ' · Ctrl+Enter to check',
    staysOnDevice: 'Stays on your device',
    clearTextBtn: 'Clear text',
    checkAnywayBtn: 'Check anyway',
    samplesTitle: 'Try a sample message',
    samplesSubtitle: 'Click one to load it into the box above',
    loadedTag: 'Loaded',
    compactHowTitle: 'How it works',
    compactHowText:
      'This prototype checks message patterns locally on your device and gives practical guidance. It does not move money, access your bank, or contact anyone.',
    clipboardUnavailable:
      'Clipboard access is unavailable — press Ctrl+V (or long-press) inside the box.',
    clipboardEmpty:
      'Your clipboard looks empty. Copy a message first and try again.',
    clipboardError:
      'Could not read clipboard automatically — paste directly into the text box.',
    sampleLoadedNote: 'Sample loaded — click “Check message” to analyse it.',
    checkingTitle: 'Checking your message…',
    checkingSubtitle:
      'Scanning locally for urgent pressure, payment or OTP requests, suspicious links, and unfamiliar UPI IDs.',
    checkingPrivacy: 'Everything stays on your device',
    cancelBtn: 'Cancel',
    riskScoreCaption: 'Risk score',
    riskLowBadge: 'Low risk',
    riskMediumBadge: 'Medium risk',
    riskHighBadge: 'High risk',
    riskLowHeadline: 'No strong warning signs found',
    riskMediumHeadline: 'Possible warning signs found',
    riskHighHeadline: 'Possible strong warning signs found',
    riskLowSummary:
      'Our local rules did not spot strong scam patterns here. This does not guarantee a message is genuine, so stay mindful with unexpected messages.',
    otpRoutineBadge: 'Routine OTP message',
    otpUnexpectedAdvice:
      'Don’t share the code. If you didn’t request it, ignore the message and check your account through its official app.',
    otpRoutineSummary:
      'This looks like a standard one-time code notification with a warning not to share it. No other strong warning signs were found.',
    riskMediumSummary:
      'A few phrases in this message deserve a second look. This check does not prove the message is unsafe, so pause and verify who sent it.',
    riskHighSummary:
      'This check spotted multiple patterns often seen in risky payment messages. It cannot prove a message is a scam, so please verify independently before acting.',
    categoryCaption: 'Likely message type',
    zeroSigns: '0 warning signs found',
    oneSign: '1 warning sign found',
    manySigns: 'warning signs found',
    shortNote:
      'Note: This snippet is very short, so there may not be enough context to catch subtle warning signs.',
    disclaimer:
      'Automated local check — this shows possible warning signs and does not guarantee whether a message is real or a scam.',
    nextStepLabel: 'Recommended next step',
    nextLow:
      'If you were not expecting this message, confirm directly with the sender before clicking links or sending money.',
    nextMedium:
      'Pause before replying or clicking anything. Verify the request through a separate, trusted channel such as your official app or a known phone number.',
    nextHigh:
      'Do not click links, share secret codes, or send money right now. Open your official bank or payment app directly to check if the message is real.',
    highlightedTitle: 'Original message with highlighted phrases',
    highlightedCaption: 'Your original text is unchanged — warning phrases are highlighted',
    reasonsTitle: 'Warning phrases explained',
    reasonsCaption: 'Sorted by strongest signal first',
    spottedLabel: 'Triggered by:',
    whatWeCheckedTitle: 'What we checked',
    allClearIntro:
      'None of the common English or Hindi scam signals below appeared in your message:',
    checklistTitle: 'Safety checklist',
    checklistSubtitle: 'Tailored to this message — tick off steps as you verify',
    simulatorTitle: '“What if I reply?” simulator',
    simulatorBadge: 'Fictional simulation',
    simulatorIntro:
      'Choose a possible action below to see a fictional example of what could happen next. No messages are sent, no money moves, and no one is contacted.',
    simulatorDisclaimer:
      'These outcomes are general fictional simulations, not predictions about the actual sender.',
    comparisonTitle: 'Safer message comparison',
    comparisonBadge: 'Example only',
    comparisonIntro:
      'Your original message above is unchanged. Here is a fictional example of a safer request and a safer way to respond.',
    comparisonRiskyLabel: 'Risky pattern example',
    comparisonSaferSenderLabel: 'Safer request example',
    comparisonSaferReplyLabel: 'Safer way to respond',
    checkAnotherBtn: 'Check another message',
    editMessageBtn: 'Edit this message',
    copySummaryBtn: 'Copy summary',
    copiedBtn: 'Summary copied!',
    copyErrorBtn: 'Copy unavailable',
    copyFallbackNote:
      'Your browser blocked automatic copying. You can select and copy the summary text directly from this page.',
    historyTitle: 'Recent checks (local demo history)',
    historySubtitle: 'Stored only in this browser — never uploaded anywhere',
    historyClearBtn: 'Clear history',
    historyEmpty: 'No messages checked yet. Check a message or sample to save it here.',
    historyOpenLabel: 'Open report',
    historyCountSuffix: 'saved',
    footerTitle: 'ScamShield Hackathon Prototype',
    footerText:
      'Local rule-based checker (English & Hindi) · No data leaves your browser · Not a substitute for your bank’s official support.',
    emptyError:
      'Please paste a payment message first so ScamShield can check it for warning signs.',
    symbolsError:
      'That only contains symbols or emojis. Paste the full message text for a more helpful check, or choose “Check anyway”.',
    numbersError:
      'That looks mostly like numbers or symbols. Try pasting the surrounding message text too, or choose “Check anyway”.',
    unbrokenError:
      'That looks like one long unbroken block of text without spaces. Check that you pasted the right message, or choose “Check anyway”.',
    shortError:
      'That looks a bit short to check reliably. Try pasting the full message — including any amounts, links, or sender claims — or choose “Check anyway”.',
    checkedItems: [
      'Urgent pressure or threatening wording',
      'Unexpected requests for payment or fees',
      'Requests for OTPs, PINs, passwords, or account details',
      'Shortened, unusual, or disguised links',
      'Claims of prizes, refunds, parcel fees, or account blocking',
      'Requests to pay an unfamiliar UPI ID or bank account',
    ],
    lowLevelShort: 'Low',
    mediumLevelShort: 'Medium',
    highLevelShort: 'High',
    concernSuffix: 'concern',
  },
  hi: {
    brandTag: 'पेमेंट सुरक्षा सहायक',
    onDeviceBadge: 'डिवाइस पर जांच',
    checkMessageBtn: 'मैसेज जांचें',
    checkThisTextBtn: 'इस टेक्स्ट की जांच करें',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    heroEyebrow: 'पूरी तरह निजी · कोई लॉगिन या सर्वर नहीं',
    heroHeading: 'कुछ अटपटा लग रहा है? थोड़ा ध्यान से जांचें।',
    heroSubtitle:
      'कोई भी संदिग्ध SMS, WhatsApp, ईमेल या भुगतान अनुरोध पेस्ट करें। DivyaDrishti आम चेतावनी संकेतों की जांच करता है—जैसे जल्दबाजी का दबाव, संदिग्ध लिंक, असामान्य भुगतान अनुरोध, या संवेदनशील जानकारी की मांग।',
    heroSubtitle2:
      'देखें कि कौन-से संकेत मिले, समझें कि वे क्यों मायने रखते हैं, और आगे क्या करना है इसकी व्यावहारिक सलाह पाएं। जवाब देने, लिंक पर क्लिक करने या पैसे भेजने से पहले एक पल रुककर जांच लें।',
    heroPrimaryCta: 'भुगतान मैसेज जांचें',
    heroSecondaryCta: 'उदाहरण रिपोर्ट देखें',
    heroReassurance: 'निजी ऑन-डिवाइस जांच · अंग्रेज़ी और हिंदी',
    previewLabel: 'उदाहरण जांच',
    previewTitle: 'संभावित मजबूत चेतावनी संकेत',
    previewSignsSuffix: 'चेतावनी संकेत मिले',
    howTitle: 'यह कैसे काम करता है',
    howSubtitle:
      'ScamShield आपके ब्राउज़र में ही मैसेज पैटर्न की जांच कर सरल सलाह देता है — यह न तो पैसे भेजता है और न ही किसी से संपर्क करता है।',
    step1Title: 'मैसेज पेस्ट करें या चुनें',
    step1Desc: 'कोई भी भुगतान मैसेज डालें या जल्दी जांचने के लिए दिया गया उदाहरण चुनें।',
    step2Title: 'स्थानीय पैटर्न जांच',
    step2Desc: 'अंग्रेज़ी व हिंदी नियम जल्दबाजी, OTP मांग, लिंक, फीस और UPI ID की जांच करते हैं।',
    step3Title: 'साफ सुरक्षा सलाह',
    step3Desc: 'संभावित चेतावनी संकेत, सुरक्षा चेकलिस्ट और काल्पनिक सिम्युलेटर देखें।',
    watchTitle: 'हम किन संकेतों को देखते हैं',
    watchSubtitle: 'संदिग्ध भुगतान मैसेज में इस्तेमाल होने वाली आम तरकीबें।',
    pattern1Title: 'गुप्त कोड की मांग',
    pattern1Desc: 'OTP, PIN, CVV या पासवर्ड मांगने वाले मैसेज पहचानता है।',
    pattern2Title: 'जल्दबाजी और धमकी',
    pattern2Desc: 'आज ही खाता बंद होने जैसी समय-सीमा की चेतावनियां पकड़ता है।',
    pattern3Title: 'छिपे हुए वेब लिंक',
    pattern3Desc: 'छोटे या संदिग्ध लिंक को पहचानता है जो नकली पेज खोल सकते हैं।',
    pattern4Title: 'पैसे पाने के नाम पर फीस',
    pattern4Desc: 'इनाम या रिफंड देने के बहाने फीस या PIN मांगने पर सतर्क करता है।',
    trackBadge: 'ट्रैक कनेक्शन',
    trackHomeText:
      'ScamShield रोज़मर्रा के भुगतान मैसेज से संदिग्ध लेन-देन की पहचान दिखाता है, जो Arrakis Pulse फ्रॉड-डिटेक्शन ट्रैक से जुड़ा है।',
    trackCompactText:
      'रोज़मर्रा के भुगतान मैसेज से संदिग्ध लेन-देन की पहचान — Arrakis Pulse फ्रॉड-डिटेक्शन ट्रैक के अनुरूप।',
    stepNavStart: 'शुरू करें',
    stepNavInput: 'मैसेज पेस्ट करें',
    stepNavChecking: 'जांच जारी…',
    stepNavResult: 'रिपोर्ट',
    backHome: 'होम पर लौटें',
    inputTitle: 'भुगतान मैसेज जांचें',
    inputSubtitle:
      'आपको मिला हुआ मूल मैसेज (हिंदी या अंग्रेज़ी) पेस्ट करें। आपका मूल मैसेज कभी बदला नहीं जाता।',
    editorLabel: 'संदिग्ध मैसेज का टेक्स्ट',
    pasteBtn: 'क्लिपबोर्ड से पेस्ट करें',
    placeholder:
      'उदाहरण: तुरंत ध्यान दें: KYC खत्म होने के कारण आपका खाता 2 घंटे में बंद हो जाएगा। लिंक खोलें और OTP दर्ज करें...',
    charSingular: 'अक्षर',
    charPlural: 'अक्षर',
    kbdHint: ' · जांचने के लिए Ctrl+Enter',
    staysOnDevice: 'आपके डिवाइस पर सुरक्षित',
    clearTextBtn: 'टेक्स्ट साफ़ करें',
    checkAnywayBtn: 'फिर भी जांचें',
    samplesTitle: 'उदाहरण मैसेज आज़माएं',
    samplesSubtitle: 'बॉक्स में लोड करने के लिए किसी एक पर क्लिक करें',
    loadedTag: 'लोड किया गया',
    compactHowTitle: 'यह कैसे काम करता है',
    compactHowText:
      'यह प्रोटोटाइप आपके डिवाइस पर ही मैसेज पैटर्न जांचता है और व्यावहारिक सलाह देता है। यह पैसे नहीं भेजता, बैंक से नहीं जुड़ता और किसी को कॉल या मैसेज नहीं करता।',
    clipboardUnavailable:
      'क्लिपबोर्ड उपलब्ध नहीं है — बॉक्स में Ctrl+V (या लॉन्ग-प्रेस) से पेस्ट करें।',
    clipboardEmpty:
      'क्लिपबोर्ड खाली है। पहले कोई मैसेज कॉपी करें और फिर से कोशिश करें।',
    clipboardError:
      'क्लिपबोर्ड अपने-आप नहीं पढ़ा जा सका — सीधे टेक्स्ट बॉक्स में पेस्ट करें।',
    sampleLoadedNote: 'उदाहरण लोड हो गया — जांचने के लिए “मैसेज जांचें” दबाएं।',
    checkingTitle: 'आपके मैसेज की जांच हो रही है…',
    checkingSubtitle:
      'जल्दबाजी के दबाव, भुगतान या OTP मांग, संदिग्ध लिंक और अनजान UPI ID की स्थानीय जांच की जा रही है।',
    checkingPrivacy: 'सब कुछ आपके डिवाइस पर ही रहता है',
    cancelBtn: 'रद्द करें',
    riskScoreCaption: 'जोखिम स्कोर',
    riskLowBadge: 'कम जोखिम',
    riskMediumBadge: 'मध्यम जोखिम',
    riskHighBadge: 'उच्च जोखिम',
    riskLowHeadline: 'कोई मजबूत चेतावनी संकेत नहीं मिले',
    riskMediumHeadline: 'संभावित चेतावनी संकेत मिले',
    riskHighHeadline: 'संभावित मजबूत चेतावनी संकेत मिले',
    riskLowSummary:
      'हमारे स्थानीय नियमों को यहाँ कोई मजबूत ठगी पैटर्न नहीं मिला। फिर भी यह गारंटी नहीं है कि मैसेज असली है, इसलिए अनजान मैसेज पर सतर्क रहें।',
    otpRoutineBadge: 'सामान्य OTP सूचना',
    otpUnexpectedAdvice:
      'यह कोड साझा न करें। अगर आपने इसका अनुरोध नहीं किया है, तो इस मैसेज को अनदेखा करें और आधिकारिक ऐप से अपना खाता जांचें।',
    otpRoutineSummary:
      'यह साझा न करने की चेतावनी वाला एक सामान्य वन-टाइम कोड मैसेज दिखता है। कोई अन्य मजबूत चेतावनी संकेत नहीं मिला।',
    riskMediumSummary:
      'इस मैसेज के कुछ हिस्से दोबारा जांचने लायक हैं। यह जांच साबित नहीं करती कि मैसेज नकली है, इसलिए रुकें और पुष्टि करें।',
    riskHighSummary:
      'इस जांच में जोखिम भरे भुगतान मैसेज में दिखने वाले कई संकेत मिले। यह साबित नहीं करता कि मैसेज निश्चित रूप से ठगी है, इसलिए आगे बढ़ने से पहले स्वतंत्र रूप से जांच करें।',
    categoryCaption: 'संभावित मैसेज प्रकार',
    zeroSigns: '0 चेतावनी संकेत मिले',
    oneSign: '1 चेतावनी संकेत मिला',
    manySigns: 'चेतावनी संकेत मिले',
    shortNote:
      'नोट: यह मैसेज बहुत छोटा है, इसलिए बारीक चेतावनी संकेत पकड़ने के लिए पर्याप्त जानकारी नहीं हो सकती।',
    disclaimer:
      'स्वचालित स्थानीय जांच — यह केवल संभावित चेतावनी संकेत दिखाती है, यह गारंटी नहीं देती कि मैसेज असली है या ठगी।',
    nextStepLabel: 'सुझाया गया अगला कदम',
    nextLow:
      'अगर आपको इस मैसेज की उम्मीद नहीं थी, तो लिंक खोलने या पैसे भेजने से पहले भेजने वाले से सीधे पुष्टि कर लें।',
    nextMedium:
      'जवाब देने या क्लिक करने से पहले रुकें। किसी भरोसेमंद माध्यम जैसे आधिकारिक ऐप या जाने-पहचाने नंबर से पुष्टि करें।',
    nextHigh:
      'अभी किसी लिंक पर क्लिक न करें, गुप्त कोड न बताएं और पैसे न भेजें। सीधे अपने आधिकारिक बैंक या पेमेंट ऐप में जाकर जांचें।',
    highlightedTitle: 'मूल मैसेज (चेतावनी शब्दों के साथ)',
    highlightedCaption: 'आपका मूल मैसेज बदला नहीं गया है — संकेत वाले शब्द हाइलाइट हैं',
    reasonsTitle: 'चेतावनी संकेतों की व्याख्या',
    reasonsCaption: 'सबसे मजबूत संकेत ऊपर दिखाए गए हैं',
    spottedLabel: 'मिला संकेत:',
    whatWeCheckedTitle: 'हमने क्या जांचा',
    allClearIntro:
      'नीचे दिए गए कोई भी आम अंग्रेज़ी या हिंदी चेतावनी संकेत आपके मैसेज में नहीं मिले:',
    checklistTitle: 'सुरक्षा चेकलिस्ट',
    checklistSubtitle: 'इस मैसेज के अनुसार सुझाव — जांचते हुए टिक करें',
    simulatorTitle: '“अगर मैं जवाब दूँ तो?” सिम्युलेटर',
    simulatorBadge: 'काल्पनिक सिम्युलेशन',
    simulatorIntro:
      'आगे क्या हो सकता है इसका काल्पनिक उदाहरण देखने के लिए कोई विकल्प चुनें। कोई मैसेज नहीं भेजा जाता, पैसे नहीं कटते और किसी से संपर्क नहीं होता।',
    simulatorDisclaimer:
      'ये परिणाम केवल सामान्य काल्पनिक उदाहरण हैं, असली भेजने वाले के बारे में भविष्यवाणी नहीं।',
    comparisonTitle: 'सुरक्षित मैसेज तुलना',
    comparisonBadge: 'केवल उदाहरण',
    comparisonIntro:
      'आपका मूल मैसेज ऊपर बिल्कुल वैसा ही है। नीचे एक सुरक्षित अनुरोध और सुरक्षित जवाब का काल्पनिक उदाहरण दिया गया है।',
    comparisonRiskyLabel: 'जोखिम भरा उदाहरण',
    comparisonSaferSenderLabel: 'सुरक्षित अनुरोध का उदाहरण',
    comparisonSaferReplyLabel: 'सुरक्षित जवाब का उदाहरण',
    checkAnotherBtn: 'दूसरा मैसेज जांचें',
    editMessageBtn: 'इस मैसेज को संपादित करें',
    copySummaryBtn: 'सारांश कॉपी करें',
    copiedBtn: 'सारांश कॉपी हो गया!',
    copyErrorBtn: 'कॉपी उपलब्ध नहीं',
    copyFallbackNote:
      'आपके ब्राउज़र ने अपने-आप कॉपी रोक दिया। आप सीधे पेज से सारांश चुनकर कॉपी कर सकते हैं।',
    historyTitle: 'हाल की जांच (लोकल डेमो हिस्ट्री)',
    historySubtitle: 'केवल इस ब्राउज़र में सहेजी गई — कहीं भेजी नहीं जाती',
    historyClearBtn: 'हिस्ट्री साफ़ करें',
    historyEmpty: 'अभी कोई मैसेज नहीं जांचा गया है। जांच करने पर वह यहाँ दिखाई देगा।',
    historyOpenLabel: 'रिपोर्ट खोलें',
    historyCountSuffix: 'सहेजे गए',
    footerTitle: 'ScamShield हैकथॉन प्रोटोटाइप',
    footerText:
      'स्थानीय नियम-आधारित जांच (अंग्रेज़ी व हिंदी) · कोई डेटा ब्राउज़र से बाहर नहीं जाता · बैंक के आधिकारिक सपोर्ट का विकल्प नहीं।',
    emptyError:
      'कृपया पहले कोई भुगतान मैसेज पेस्ट करें ताकि ScamShield उसकी जांच कर सके।',
    symbolsError:
      'इसमें केवल चिह्न या इमोजी हैं। बेहतर जांच के लिए पूरा मैसेज पेस्ट करें या “फिर भी जांचें” चुनें।',
    numbersError:
      'यह ज़्यादातर नंबर या चिह्नों जैसा दिखता है। आसपास का पूरा मैसेज टेक्स्ट भी पेस्ट करें या “फिर भी जांचें” चुनें।',
    unbrokenError:
      'यह बिना स्पेस वाला बहुत लंबा टेक्स्ट दिखता है। जांच लें कि सही मैसेज पेस्ट हुआ है या “फिर भी जांचें” चुनें।',
    shortError:
      'यह सही जांच के लिए थोड़ा छोटा है। राशि, लिंक या भेजने वाले का नाम जोड़कर पूरा मैसेज पेस्ट करें या “फिर भी जांचें” चुनें।',
    checkedItems: [
      'तुरंत दबाव या धमकी भरी भाषा',
      'अचानक भुगतान या फीस की मांग',
      'OTP, PIN, पासवर्ड या खाते की जानकारी की मांग',
      'छोटे, अजीब या संदिग्ध लिंक',
      'इनाम, रिफंड, पार्सल फीस या खाता बंद होने का दावा',
      'अनजान UPI ID या बैंक खाते में पैसे भेजने की मांग',
    ],
    lowLevelShort: 'कम',
    mediumLevelShort: 'मध्यम',
    highLevelShort: 'उच्च',
    concernSuffix: 'स्तर',
  },
} as const;
