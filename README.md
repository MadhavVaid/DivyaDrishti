# DivyaDrishti

**See the signs. Stay safe.**

**Live demo:** [divyadrishti-three.vercel.app](https://divyadrishti-three.vercel.app/)

Something feels off? Take a closer look.

DivyaDrishti is a payment-safety prototype that helps people understand suspicious SMS messages, WhatsApp texts, emails, and payment requests. It highlights possible warning signs locally, explains why they may matter, and offers practical guidance on what to do next.

## Features

- **Local message checker:** Analyses pasted messages on-device using context-aware English, Hindi, and Roman Hindi rules. Never uses an external AI API to decide risk scores.
- **Context-aware OTP checks:** Mentioning “OTP” or a routine “do not share” notice does not increase risk by itself. High risk requires a direct dangerous request or multiple independent warning signs.
- **Plain-language results:** Shows a risk level, score, category, highlighted phrases, safety checklist, safer reply comparison, and “What if I reply?” simulator.
- **English & Hindi:** Switch interface language (and light/dark mode) anytime while keeping your pasted message unchanged.
- **Scam Safety Chat (with optional Google Gemini AI):** Persistent floating 3-path chatbot with instant local guided flows and optional Google Gemini responses via `/api/chat` (`@google/genai`) for open-ended safety questions — with automatic fallback to local answers if AI is not configured or unavailable.
- **Recent checks:** Local browser history (`localStorage`) with reopen and clear controls.

## Environment variables (Gemini AI chat)

Open-ended questions in **Scam Safety Chat** call the server-side Vercel Function at `api/chat.ts`, which uses the official Google Gen AI JavaScript SDK (`@google/genai`).

Configure these **server-side** environment variables (never prefix with `VITE_`):

| Variable | Description |
| --- | --- |
| `GEMINI_API_KEY` | Your Google AI Studio / Gemini API key |
| `GEMINI_MODEL` | Configurable Gemini text model name (defaults to `gemini-flash-latest`) |

### Local setup
1. Run the frontend locally with:
   ```bash
   npm install
   npm run dev
   ```
   No `vercel dev` command is required for local testing. When `/api/chat` is not running locally, **Scam Safety Chat** automatically falls back to its built-in local FAQ guide.
2. If you keep local environment variables in `.env.local`, it is ignored by Git and must never be committed. Do not put any real API key in source files or `VITE_` variables.

### Vercel deployment setup
1. Open your project in the **Vercel Dashboard**.
2. Go to **Settings → Environment Variables**.
3. Add `GEMINI_API_KEY` (required) and optionally `GEMINI_MODEL` (defaults to `gemini-flash-latest`) for **Production** (and **Preview** if desired).
4. Push your changes to `main` (or trigger a redeploy) so the `/api/chat` serverless function picks up the variables.

### Build

```bash
npm run build
```

## Privacy and limitations

- **Message checker:** Always runs **100% locally in your browser**. Pasted messages are never automatically sent to Gemini or any server. Recent checks are stored only in that browser.
- **Scam Safety Chat:** When `/api/chat` is configured with `GEMINI_API_KEY`, chatbot messages (and minimal chat context) are sent to Google Gemini to generate replies. Do not paste real OTPs, PINs, passwords, or full card/financial details into chat.
- Treat results and chat responses as general safety guidance — never as a guarantee or verification of a sender’s identity.

## Hackathon track

DivyaDrishti demonstrates **fraud detection** for the Arrakis Pulse track through an everyday payment-safety use case.

## Repository

[View the DivyaDrishti GitHub repository](https://github.com/MadhavVaid/DivyaDrishti)
