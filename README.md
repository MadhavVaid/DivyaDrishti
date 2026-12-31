# DivyaDrishti

**See the signs. Stay safe.**

**Live demo:** [divyadrishti-three.vercel.app](https://divyadrishti-three.vercel.app/)

Something feels off? Take a closer look.

DivyaDrishti is a payment-safety prototype that helps people understand suspicious SMS messages, WhatsApp texts, emails, and payment requests. It highlights possible warning signs locally, explains why they may matter, and offers practical guidance on what to do next.

## Features

- **Local message checker:** Analyses pasted messages on-device using context-aware English, Hindi, and Roman Hindi rules.
- **Screenshot checking (browser-side OCR):** Upload or drop a PNG, JPG/JPEG, or WEBP screenshot to extract English and/or Hindi text locally with **Tesseract.js**, review and edit the text, then press **Check this text** to run the same local detector. Images are cleared from memory when removed, reset, or when leaving the checker, and are never uploaded or saved.
- **Context-aware OTP checks:** Mentioning “OTP” or a routine “do not share” notice does not increase risk by itself. High risk requires a direct dangerous request or multiple independent warning signs.
- **Plain-language results:** Shows a risk level, score, category, highlighted phrases, safety checklist, safer reply comparison, and “What if I reply?” simulator.
- **English & Hindi:** Switch interface language (and light/dark mode) anytime while keeping your pasted message unchanged.
- **Scam Safety Chat:** Persistent floating 3-path chatbot running locally in the browser (learning about scams, receiving a suspicious message or call, and opening a suspicious link).
- **Recent checks:** Local browser history (`localStorage`) with reopen and clear controls.

## How to use it

1. Paste a message you’re unsure about — **or** select **Upload screenshot** (PNG, JPG/JPEG, or WEBP) to extract text in your browser.
2. If you uploaded a screenshot, review and edit any OCR mistakes in the text box, then press **Check this text**. For pasted text, press **Check message**.
3. Review the possible warning signs, highlighted phrases, and suggested next step.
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

Message analysis, screenshot OCR (via Tesseract.js in WebAssembly), and Scam Safety Chat run locally in the browser with no backend or external AI APIs. Uploaded screenshots are never uploaded, saved, or sent anywhere and are cleared from memory when removed or when you leave the checker. (The first time you run OCR for a language, your browser downloads Tesseract’s language data file directly from its CDN.)

Recent text checks are stored only in that browser. DivyaDrishti does not verify a sender’s identity, guarantee whether a message is genuine, move money, or submit reports.

Treat results as guidance, not certainty. Never share real OTPs, PINs, passwords, or full card details.

## Hackathon track

DivyaDrishti demonstrates **fraud detection** for the Arrakis Pulse track through an everyday payment-safety use case.

## Repository

[View the DivyaDrishti GitHub repository](https://github.com/MadhavVaid/DivyaDrishti)
