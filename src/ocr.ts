/**
 * Browser-side screenshot OCR helper using Tesseract.js (English & Hindi).
 *
 * Images are processed entirely inside the browser via WebAssembly.
 * Screenshots and extracted text are NEVER uploaded to any API or backend,
 * and workers are terminated immediately after each scan to free memory.
 */

export type OcrLanguage = 'eng+hin' | 'eng' | 'hin';

export type OcrStage =
  | 'loading_engine'
  | 'loading_language'
  | 'recognizing'
  | 'done';

export interface OcrProgress {
  stage: OcrStage;
  percent: number;
}

export const ACCEPTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
]);

export const ACCEPTED_IMAGE_EXTENSIONS = /\.(png|jpe?g|webp)$/i;
export const MAX_IMAGE_BYTES = 12 * 1024 * 1024; // 12 MB safety cap

export type ImageValidationError = 'unsupported_type' | 'too_large' | null;

export function validateScreenshotFile(file: File): ImageValidationError {
  const validMime = ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase());
  const validExt = ACCEPTED_IMAGE_EXTENSIONS.test(file.name);
  if (!validMime && !validExt) {
    return 'unsupported_type';
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return 'too_large';
  }
  return null;
}

function mapStatusToStage(status: string): OcrStage {
  const lower = status.toLowerCase();
  if (lower.includes('recogniz')) return 'recognizing';
  if (lower.includes('language') || lower.includes('traineddata')) {
    return 'loading_language';
  }
  return 'loading_engine';
}

function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractTextFromImage(
  file: File,
  ocrLang: OcrLanguage,
  onProgress: (progress: OcrProgress) => void,
  signal: AbortSignal,
): Promise<string> {
  onProgress({ stage: 'loading_engine', percent: 5 });

  // Lazy-load Tesseract.js only when the user actually scans a screenshot.
  const { createWorker } = await import('tesseract.js');

  if (signal.aborted) {
    throw new DOMException('OCR cancelled', 'AbortError');
  }

  let terminated = false;
  const worker = await createWorker(ocrLang, 1, {
    logger: (message: { status?: string; progress?: number }) => {
      if (signal.aborted || !message.status) return;
      const stage = mapStatusToStage(message.status);
      const rawPct = typeof message.progress === 'number' ? message.progress : 0;
      const percent = Math.max(5, Math.min(100, Math.round(rawPct * 100)));
      onProgress({ stage, percent });
    },
  });

  const handleAbort = () => {
    if (!terminated) {
      terminated = true;
      void worker.terminate();
    }
  };
  signal.addEventListener('abort', handleAbort, { once: true });

  try {
    if (signal.aborted) {
      throw new DOMException('OCR cancelled', 'AbortError');
    }

    const result = await worker.recognize(file);
    if (signal.aborted) {
      throw new DOMException('OCR cancelled', 'AbortError');
    }

    onProgress({ stage: 'done', percent: 100 });
    return cleanExtractedText(result.data.text ?? '');
  } finally {
    signal.removeEventListener('abort', handleAbort);
    if (!terminated) {
      terminated = true;
      await worker.terminate();
    }
  }
}
