import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import type { Language } from '../i18n';
import {
  extractTextFromImage,
  validateScreenshotFile,
  type OcrLanguage,
  type OcrProgress,
} from '../ocr';
import { ImageIcon, LockIcon, TrashIcon, UploadIcon } from './Icons';

export interface ScreenshotUploadProps {
  lang: Language;
  /** Called with extracted text (or '' if OCR returned empty). Never triggers scam check automatically. */
  onTextExtracted: (text: string) => void;
  /** Called when the user removes the screenshot. */
  onCleared: () => void;
  /** Increment this to programmatically clear the screenshot from memory (e.g., Clear text / Start over). */
  resetToken: number;
}

const OCR_COPY = {
  en: {
    uploadBtn: 'Upload screenshot',
    replaceBtn: 'Change image',
    dropTitle: 'Drop a screenshot here, or choose an image',
    dropFormats: 'PNG, JPG/JPEG, or WEBP · max 12 MB',
    privacyNote: 'Processed in your browser — image is never uploaded or saved.',
    ocrLangLabel: 'Text language:',
    ocrLangBoth: 'English + Hindi',
    ocrLangEn: 'English',
    ocrLangHi: 'Hindi',
    stageEngine: 'Preparing text reader…',
    stageLanguage: 'Loading language data…',
    stageRecognizing: 'Reading text from screenshot…',
    cancelBtn: 'Cancel',
    removeBtn: 'Remove',
    retryBtn: 'Retry',
    extractedOk:
      'Text extracted into the box above. Please review and fix any mistakes, then press “Check this text.”',
    emptyText:
      'No readable text was found in this image. Try a clearer, well-cropped screenshot or paste the text manually.',
    unsupportedType:
      'Please choose a PNG, JPG/JPEG, or WEBP screenshot image.',
    tooLarge:
      'This image is larger than 12 MB. Please choose a smaller or cropped screenshot.',
    genericError:
      'Could not read text from this screenshot. Make sure the image is valid (and first-time OCR has internet to load language data), or paste the message manually.',
    previewAlt: 'Uploaded screenshot preview',
    dropActive: 'Release to read screenshot text',
  },
  hi: {
    uploadBtn: 'स्क्रीनशॉट अपलोड करें',
    replaceBtn: 'तस्वीर बदलें',
    dropTitle: 'यहाँ स्क्रीनशॉट ड्रॉप करें या तस्वीर चुनें',
    dropFormats: 'PNG, JPG/JPEG या WEBP · अधिकतम 12 MB',
    privacyNote: 'ब्राउज़र में ही जांच — तस्वीर कभी अपलोड या सहेजी नहीं जाती।',
    ocrLangLabel: 'टेक्स्ट भाषा:',
    ocrLangBoth: 'अंग्रेज़ी + हिंदी',
    ocrLangEn: 'अंग्रेज़ी',
    ocrLangHi: 'हिंदी',
    stageEngine: 'टेक्स्ट रीडर तैयार हो रहा है…',
    stageLanguage: 'भाषा डेटा लोड हो रहा है…',
    stageRecognizing: 'स्क्रीनशॉट से टेक्स्ट पढ़ा जा रहा है…',
    cancelBtn: 'रद्द करें',
    removeBtn: 'हटाएं',
    retryBtn: 'फिर कोशिश करें',
    extractedOk:
      'टेक्स्ट ऊपर बॉक्स में निकाल लिया गया है। कृपया OCR की किसी गलती को जांचें और सुधारें, फिर “इस टेक्स्ट की जांच करें” दबाएं।',
    emptyText:
      'इस तस्वीर में पढ़ने योग्य टेक्स्ट नहीं मिला। कृपया साफ़ और क्रॉप किया गया स्क्रीनशॉट आज़माएं या टेक्स्ट सीधे पेस्ट करें।',
    unsupportedType:
      'कृपया PNG, JPG/JPEG या WEBP स्क्रीनशॉट चुनें।',
    tooLarge:
      'यह तस्वीर 12 MB से बड़ी है। कृपया छोटी या क्रॉप की गई तस्वीर चुनें।',
    genericError:
      'इस स्क्रीनशॉट से टेक्स्ट नहीं पढ़ा जा सका। सुनिश्चित करें कि तस्वीर सही है (पहली बार भाषा डेटा लोड करने के लिए इंटरनेट चाहिए), या मैसेज सीधे पेस्ट करें।',
    previewAlt: 'अपलोड किए गए स्क्रीनशॉट का पूर्वावलोकन',
    dropActive: 'टेक्स्ट पढ़ने के लिए यहाँ छोड़ें',
  },
} as const;

type OcrStatus = 'idle' | 'processing' | 'success' | 'empty' | 'error';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ScreenshotUpload({
  lang,
  onTextExtracted,
  onCleared,
  resetToken,
}: ScreenshotUploadProps) {
  const c = OCR_COPY[lang];
  const [ocrLang, setOcrLang] = useState<OcrLanguage>('eng+hin');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<OcrStatus>('idle');
  const [progress, setProgress] = useState<OcrProgress>({
    stage: 'loading_engine',
    percent: 0,
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const lastResetTokenRef = useRef(resetToken);

  const revokePreview = () => {
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
  };

  const abortActiveOcr = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
  };

  const clearAll = (notifyParent: boolean) => {
    abortActiveOcr();
    revokePreview();
    setFile(null);
    setPreviewUrl(null);
    setStatus('idle');
    setProgress({ stage: 'loading_engine', percent: 0 });
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (notifyParent) onCleared();
  };

  // Free image object URL & terminate OCR worker automatically when leaving the checker.
  useEffect(() => {
    return () => {
      abortActiveOcr();
      revokePreview();
    };
  }, []);

  // Respond when parent clears/resets the checker.
  useEffect(() => {
    if (resetToken !== lastResetTokenRef.current) {
      lastResetTokenRef.current = resetToken;
      clearAll(false);
    }
  });

  const runOcr = async (targetFile: File, targetLang: OcrLanguage) => {
    abortActiveOcr();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus('processing');
    setErrorMsg('');
    setProgress({ stage: 'loading_engine', percent: 5 });

    try {
      const text = await extractTextFromImage(
        targetFile,
        targetLang,
        (next) => {
          if (!controller.signal.aborted) setProgress(next);
        },
        controller.signal,
      );

      if (controller.signal.aborted) return;

      if (!text) {
        setStatus('empty');
        return;
      }

      setStatus('success');
      onTextExtracted(text);
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === 'AbortError')
      ) {
        return;
      }
      setStatus('error');
      setErrorMsg(c.genericError);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
      }
    }
  };

  const handleSelectedFile = (nextFile: File | null | undefined) => {
    if (!nextFile) return;

    const validationError = validateScreenshotFile(nextFile);
    if (validationError) {
      abortActiveOcr();
      revokePreview();
      setFile(null);
      setPreviewUrl(null);
      setStatus('error');
      setErrorMsg(
        validationError === 'unsupported_type'
          ? c.unsupportedType
          : c.tooLarge,
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    revokePreview();
    const objectUrl = URL.createObjectURL(nextFile);
    previewUrlRef.current = objectUrl;
    setFile(nextFile);
    setPreviewUrl(objectUrl);
    void runOcr(nextFile, ocrLang);
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleSelectedFile(event.target.files?.[0]);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const dropped = event.dataTransfer.files?.[0];
    handleSelectedFile(dropped);
  };

  const stageLabel =
    progress.stage === 'recognizing'
      ? c.stageRecognizing
      : progress.stage === 'loading_language'
        ? c.stageLanguage
        : c.stageEngine;

  return (
    <div className="ocr-section">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
        className="sr-only"
        aria-label={c.uploadBtn}
        onChange={handleInputChange}
      />

      <div className="ocr-toolbar">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={status === 'processing'}
        >
          <UploadIcon className="mini-icon" />
          {file ? c.replaceBtn : c.uploadBtn}
        </button>

        <div className="ocr-lang-row">
          <label htmlFor="ocr-lang-select" className="ocr-lang-label">
            {c.ocrLangLabel}
          </label>
          <select
            id="ocr-lang-select"
            className="ocr-lang-select"
            value={ocrLang}
            disabled={status === 'processing'}
            onChange={(e) => {
              const next = e.target.value as OcrLanguage;
              setOcrLang(next);
              if (file && status !== 'processing') {
                void runOcr(file, next);
              }
            }}
          >
            <option value="eng+hin">{c.ocrLangBoth}</option>
            <option value="eng">{c.ocrLangEn}</option>
            <option value="hin">{c.ocrLangHi}</option>
          </select>
        </div>
      </div>

      {!file && (
        <div
          className={`ocr-dropzone ${isDragging ? 'ocr-dropzone-active' : ''}`}
          role="button"
          tabIndex={0}
          aria-label={c.dropTitle}
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <ImageIcon className="ocr-drop-icon" />
          <div className="ocr-drop-copy">
            <strong>{isDragging ? c.dropActive : c.dropTitle}</strong>
            <span>{c.dropFormats}</span>
          </div>
        </div>
      )}

      {file && previewUrl && (
        <div className="ocr-file-card">
          <img
            src={previewUrl}
            alt={c.previewAlt}
            className="ocr-thumb"
          />
          <div className="ocr-file-info">
            <div className="ocr-file-head">
              <strong className="ocr-file-name" title={file.name}>
                {file.name}
              </strong>
              <span className="ocr-file-size">{formatBytes(file.size)}</span>
            </div>

            {status === 'processing' && (
              <div className="ocr-progress-wrap" role="status" aria-live="polite">
                <div className="ocr-progress-row">
                  <span>{stageLabel}</span>
                  <span className="ocr-pct">{progress.percent}%</span>
                </div>
                <div className="ocr-progress-track" aria-hidden="true">
                  <div
                    className="ocr-progress-fill"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="ocr-file-actions">
              {status === 'processing' ? (
                <button
                  type="button"
                  className="text-action"
                  onClick={() => clearAll(true)}
                >
                  {c.cancelBtn}
                </button>
              ) : (
                <>
                  {(status === 'error' || status === 'empty') && (
                    <button
                      type="button"
                      className="text-action"
                      onClick={() => void runOcr(file, ocrLang)}
                    >
                      {c.retryBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    className="text-action text-action-danger"
                    onClick={() => clearAll(true)}
                  >
                    <TrashIcon className="mini-icon" />
                    {c.removeBtn}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {status === 'success' && (
        <p className="ocr-status ocr-status-ok" role="status">
          {c.extractedOk}
        </p>
      )}
      {status === 'empty' && (
        <p className="ocr-status ocr-status-warn" role="alert">
          {c.emptyText}
        </p>
      )}
      {status === 'error' && errorMsg && (
        <p className="ocr-status ocr-status-err" role="alert">
          {errorMsg}
        </p>
      )}

      <p className="ocr-privacy">
        <LockIcon className="mini-icon" />
        {c.privacyNote}
      </p>
    </div>
  );
}
