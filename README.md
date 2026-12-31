# DivyaDrishti

**See the signs. Stay safe.**

**Live demo:** [divyadrishti-three.vercel.app](https://divyadrishti-three.vercel.app/)

Something feels off? Take a closer look.

DivyaDrishti is a payment-safety prototype that helps people understand suspicious SMS messages, WhatsApp texts, emails, and payment requests. It highlights possible warning signs locally, explains why they may matter, and offers practical guidance on what to do next.

## Features

- **Local message checker:** Analyses pasted messages on-device using context-aware English, Hindi, and Roman Hindi rules.
- **Context-aware OTP checks:** Mentioning “OTP” or a routine “do not share” notice does not increase risk by itself. High risk requires a direct dangerous request or multiple independent warning signs.
- **Plain-language results:** Shows a risk level, score, category, highlighted phrases, safety checklist, safer reply comparison, and “What if I reply?” simulator.
- **English & Hindi:** Switch interface language (and light/dark mode) anytime while keeping your pasted message unchanged.
- **Scam Safety Chat:** Persistent floating 3-path chatbot running locally in the browser (learning about scams, receiving a suspicious message or call, and opening a suspicious link).
- **Recent checks:** Local browser history (`localStorage`) with reopen and clear controls.

## How to use it

1. Paste a message you’re unsure about.
2. Select **Check a payment message**.
3. Review the possible warning signs and suggested next step.
4. Open **Scam Safety Chat** for guided safety help before or without checking a message.

## Run locally

Make sure Node.js and npm are installed, then run:

```bash
npm install
npm run dev
```

Open the local URL shown in the terminal.

To create a production build:

```bash
npm run build
```

## Privacy and limitations

Message analysis and Scam Safety Chat run locally in the browser with no backend or external AI APIs. Recent checks are stored only in that browser. DivyaDrishti does not verify a sender’s identity, guarantee whether a message is genuine, move money, or submit reports.

Treat results as guidance, not certainty. Never share real OTPs, PINs, passwords, or full card details.

## Hackathon track

DivyaDrishti demonstrates **fraud detection** for the Arrakis Pulse track through an everyday payment-safety use case.

## Repository

[View the DivyaDrishti GitHub repository](https://github.com/MadhavVaid/DivyaDrishti)
