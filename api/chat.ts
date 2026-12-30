/**
 * Vercel Serverless Function: POST /api/chat
 *
 * Uses the official Google Gen AI JavaScript SDK (@google/genai) for open-ended
 * Scam Safety Chat questions ONLY. Never used by the local message scanner.
 *
 * Required server-side environment variables (never use VITE_ prefixes):
 *   - GEMINI_API_KEY : Your Google AI Studio / Gemini API key
 *   - GEMINI_MODEL   : Optional model name (defaults to 'gemini-flash-latest')
 */

import { GoogleGenAI } from '@google/genai';

declare const process: {
  env: Record<string, string | undefined>;
};

type Language = 'en' | 'hi';
type ChatPath = 'menu' | 'learn' | 'received' | 'link';

interface IncomingTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface IncomingBody {
  message?: unknown;
  language?: unknown;
  path?: unknown;
  context?: unknown;
  history?: unknown;
}

const DEFAULT_MODEL = 'gemini-flash-latest';
const MAX_MESSAGE_CHARS = 600;
const MAX_HISTORY_TURNS = 6;
const MAX_HISTORY_CHARS = 400;

const ALLOWED_PATHS = new Set<ChatPath>(['menu', 'learn', 'received', 'link']);
const ALLOWED_CHANNELS = new Set(['message', 'call']);
const ALLOWED_RECEIVED_ACTIONS = new Set([
  'only_received',
  'replied',
  'clicked',
  'paid',
  'shared_details',
]);
const ALLOWED_LINK_OUTCOMES = new Set([
  'only_viewed',
  'entered_info',
  'downloaded',
  'permissions',
  'paid',
]);

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function containsSensitiveDetails(text: string): boolean {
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

function buildSystemInstruction(
  lang: Language,
  path: ChatPath,
  contextNote: string,
): string {
  const languageDirective =
    lang === 'hi'
      ? 'Respond in simple, natural Hindi (Devanagari). Keep acronyms like OTP, PIN, UPI, and KYC clear.'
      : 'Respond in simple, calm, clear English.';

  return [
    'You are the Scam Safety Chat guide inside DivyaDrishti, a payment-safety educational prototype.',
    languageDirective,
    'Answer the user’s actual scam-safety question directly in 2 to 4 concise, practical sentences.',
    'Keep a calm, respectful, non-judgmental tone. Never shame the user if they clicked, replied, shared info, or paid.',
    'Explain possible consequences as hypothetical scenarios — never claim certainty, never claim you can verify a sender, never predict what a specific sender will do, and never replace official bank or police support.',
    'Never ask the user to share or type real OTPs, PINs, passwords, CVVs, full card numbers, or bank login details.',
    'Do not claim that merely opening a link automatically compromised a device.',
    'When money was already paid or account/card details were shared, advise contacting the bank or payment provider through an official app or helpline (and mentioning 1930 / cybercrime.gov.in for India when relevant).',
    'If a question is clearly unrelated to scam safety, politely say what you can help with and suggest one related scam-safety question.',
    `Current guided chat path: ${path}.${contextNote ? ` Session context: ${contextNote}` : ''}`,
  ].join(' ');
}

function sanitizeContext(raw: unknown): string {
  if (!raw || typeof raw !== 'object') return '';
  const ctx = raw as Record<string, unknown>;
  const notes: string[] = [];
  if (
    typeof ctx.receivedChannel === 'string' &&
    ALLOWED_CHANNELS.has(ctx.receivedChannel)
  ) {
    notes.push(`channel=${ctx.receivedChannel}`);
  }
  if (
    typeof ctx.receivedAction === 'string' &&
    ALLOWED_RECEIVED_ACTIONS.has(ctx.receivedAction)
  ) {
    notes.push(`action=${ctx.receivedAction}`);
  }
  if (
    typeof ctx.linkOutcome === 'string' &&
    ALLOWED_LINK_OUTCOMES.has(ctx.linkOutcome)
  ) {
    notes.push(`linkOutcome=${ctx.linkOutcome}`);
  }
  return notes.join(', ');
}

function sanitizeHistory(raw: unknown): IncomingTurn[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: IncomingTurn[] = [];
  for (const item of raw.slice(-MAX_HISTORY_TURNS)) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    if (
      (t.role !== 'user' && t.role !== 'assistant') ||
      typeof t.text !== 'string'
    ) {
      continue;
    }
    const text = t.text.trim().slice(0, MAX_HISTORY_CHARS);
    if (!text || (t.role === 'user' && containsSensitiveDetails(text))) {
      continue;
    }
    cleaned.push({ role: t.role, text });
  }
  return cleaned;
}

function classifyError(err: unknown): {
  status: number;
  error: string;
  message: string;
} {
  const rawStatus =
    err && typeof err === 'object' && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : NaN;
  const msg = err instanceof Error ? err.message.toLowerCase() : '';

  if (rawStatus === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('rate')) {
    return {
      status: 429,
      error: 'rate_limit',
      message: 'AI service is busy right now. Please try again shortly.',
    };
  }
  if (
    rawStatus === 401 ||
    rawStatus === 403 ||
    msg.includes('api key') ||
    msg.includes('unauthorized') ||
    msg.includes('permission')
  ) {
    return {
      status: 502,
      error: 'auth_error',
      message: 'AI service credentials could not be verified.',
    };
  }
  return {
    status: 502,
    error: 'upstream_error',
    message: 'AI service is temporarily unavailable.',
  };
}

export async function POST(request: Request): Promise<Response> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;

  let body: IncomingBody;
  try {
    body = (await request.json()) as IncomingBody;
  } catch {
    return jsonResponse(
      { error: 'invalid_json', fallback: true, message: 'Invalid JSON request body.' },
      400,
    );
  }

  const rawMessage = typeof body.message === 'string' ? body.message.trim() : '';
  if (!rawMessage) {
    return jsonResponse(
      { error: 'empty_message', fallback: false, message: 'Please enter a chat message.' },
      400,
    );
  }

  if (rawMessage.length > MAX_MESSAGE_CHARS) {
    return jsonResponse(
      {
        error: 'message_too_long',
        fallback: false,
        message: `Please keep your chat question under ${MAX_MESSAGE_CHARS} characters.`,
      },
      400,
    );
  }

  const language: Language = body.language === 'hi' ? 'hi' : 'en';
  const path: ChatPath =
    typeof body.path === 'string' && ALLOWED_PATHS.has(body.path as ChatPath)
      ? (body.path as ChatPath)
      : 'menu';

  // Server-side guard: never forward sensitive-looking codes/numbers to Gemini.
  if (containsSensitiveDetails(rawMessage)) {
    return jsonResponse(
      {
        error: 'sensitive_input',
        fallback: true,
        message:
          language === 'hi'
            ? 'कृपया असली OTP, PIN, पासवर्ड या कार्ड नंबर न भेजें।'
            : 'Please do not send real OTPs, PINs, passwords, or card numbers.',
      },
      400,
    );
  }

  if (!apiKey) {
    return jsonResponse(
      {
        error: 'missing_key',
        fallback: true,
        message: 'AI chat is not configured on this server yet.',
      },
      503,
    );
  }

  const contextNote = sanitizeContext(body.context);
  const history = sanitizeHistory(body.history);

  const contents = [
    ...history.map((turn) => ({
      role: turn.role === 'assistant' ? ('model' as const) : ('user' as const),
      parts: [{ text: turn.text }],
    })),
    { role: 'user' as const, parts: [{ text: rawMessage }] },
  ];

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: buildSystemInstruction(language, path, contextNote),
        maxOutputTokens: 350,
        temperature: 0.4,
      },
    });

    const replyText = typeof response.text === 'string' ? response.text.trim() : '';
    if (!replyText) {
      return jsonResponse(
        {
          error: 'empty_response',
          fallback: true,
          message: 'AI service returned an empty reply.',
        },
        502,
      );
    }

    return jsonResponse(
      {
        reply: replyText,
        source: 'gemini',
        model,
      },
      200,
    );
  } catch (err) {
    // Do not log keys or user message contents.
    const mapped = classifyError(err);
    return jsonResponse(
      {
        error: mapped.error,
        fallback: true,
        message: mapped.message,
      },
      mapped.status,
    );
  }
}

export async function GET(): Promise<Response> {
  return jsonResponse({ error: 'method_not_allowed' }, 405);
}
