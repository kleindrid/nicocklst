import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Check,
  Copy,
  History,
  Star,
  Volume2,
  X,
} from 'lucide-react';

interface LanguageOption {
  code: string;
  label: string;
  speechLang: string;
}

const SOURCE_LANGUAGES: LanguageOption[] = [
  { code: 'auto', label: 'Detect Language', speechLang: 'en-US' },
  { code: 'pt', label: 'Portuguese', speechLang: 'pt-BR' },
  { code: 'en', label: 'English', speechLang: 'en-US' },
  { code: 'de', label: 'German', speechLang: 'de-DE' },
  { code: 'ko', label: 'Korean', speechLang: 'ko-KR' },
  { code: 'fr', label: 'French', speechLang: 'fr-FR' },
  { code: 'es', label: 'Spanish', speechLang: 'es-ES' },
  { code: 'ja', label: 'Japanese', speechLang: 'ja-JP' },
];

const TARGET_LANGUAGES = SOURCE_LANGUAGES.filter((l) => l.code !== 'auto');

interface TranslationRecord {
  id: string;
  sourceLang: string;
  targetLang: string;
  sourceText: string;
  translatedText: string;
  romanization?: string;
  starred: boolean;
}

export const TranslateApp: React.FC<{
  soundMuted?: boolean;
}> = ({ soundMuted = false }) => {
  const [sourceLang, setSourceLang] = useState('de');
  const [targetLang, setTargetLang] = useState('ko');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [romanization, setRomanization] = useState('');
  const [detectedLang, setDetectedLang] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<TranslationRecord[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const trimmed = inputText.trim();
    if (!trimmed) {
      abortRef.current?.abort();
      setTranslatedText('');
      setRomanization('');
      setDetectedLang(null);
      setErrorMsg(null);
      setLoading(false);
      return;
    }

    const timer = window.setTimeout(() => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      setLoading(true);
      setErrorMsg(null);

      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(
        sourceLang
      )}&tl=${encodeURIComponent(targetLang)}&dt=t&dt=rm&q=${encodeURIComponent(
        trimmed
      )}`;

      fetch(url, { signal: controller.signal })
        .then((res) =>
          res.ok ? res.json() : Promise.reject(new Error('Translation unavailable'))
        )
        .then((data) => {
          const segments = Array.isArray(data?.[0]) ? data[0] : [];
          const combined = segments
            .map((seg: unknown) =>
              Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''
            )
            .join('');
          const romanSeg = segments.find(
            (seg: unknown) =>
              Array.isArray(seg) && seg[0] === null && typeof seg[2] === 'string'
          );
          const roman =
            Array.isArray(romanSeg) && typeof romanSeg[2] === 'string'
              ? romanSeg[2]
              : '';
          const detected =
            typeof data?.[2] === 'string' ? data[2] : null;

          setTranslatedText(combined);
          setRomanization(roman);
          setDetectedLang(detected);
          setLoading(false);

          if (combined) {
            setHistory((prev) => {
              const existingIdx = prev.findIndex(
                (item) =>
                  item.sourceText === trimmed &&
                  item.targetLang === targetLang &&
                  item.sourceLang === (detected ?? sourceLang)
              );
              if (existingIdx >= 0) return prev;
              const entry: TranslationRecord = {
                id: `tr-${Date.now()}`,
                sourceLang: sourceLang === 'auto' && detected ? detected : sourceLang,
                targetLang,
                sourceText: trimmed,
                translatedText: combined,
                romanization: roman || undefined,
                starred: false,
              };
              return [entry, ...prev].slice(0, 20);
            });
          }
        })
        .catch((err) => {
          if (err?.name === 'AbortError') return;
          setLoading(false);
          setErrorMsg('Could not reach translation service.');
        });
    }, 340);

    return () => window.clearTimeout(timer);
  }, [inputText, sourceLang, targetLang]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleSwapLanguages = () => {
    const effectiveSource =
      sourceLang === 'auto' ? detectedLang ?? 'en' : sourceLang;
    if (effectiveSource === targetLang) return;
    setSourceLang(targetLang);
    setTargetLang(effectiveSource);
    if (translatedText) {
      setInputText(translatedText);
    }
  };

  const handleSpeak = (text: string, langCode: string) => {
    if (!text.trim() || soundMuted) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const match = SOURCE_LANGUAGES.find((l) => l.code === langCode);
      utterance.lang = match?.speechLang ?? langCode;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on unsupported browsers
    }
  };

  const handleCopy = () => {
    if (!translatedText) return;
    navigator.clipboard?.writeText(translatedText).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  };

  const toggleStarHistory = (id: string) => {
    setHistory((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, starred: !item.starred } : item
      )
    );
  };

  const visibleHistory = showSavedOnly
    ? history.filter((h) => h.starred)
    : history;

  const langName = (code: string) =>
    SOURCE_LANGUAGES.find((l) => l.code === code)?.label ?? code.toUpperCase();

  return (
    <div className="flex h-full flex-col bg-[#121316] pt-[88px] pb-6 text-white">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-3">
        <div className="flex items-center gap-2">
          <span className="text-[22px] font-semibold tracking-tight text-white">
            Google{' '}
            <span className="font-normal text-zinc-300">Translate</span>
          </span>
        </div>
        <button
          type="button"
          onClick={() => setShowSavedOnly((v) => !v)}
          aria-label="Toggle saved translations"
          className={`flex h-8 items-center gap-1 rounded-full px-2.5 text-[11.5px] font-semibold transition-colors ${
            showSavedOnly
              ? 'bg-amber-400/20 text-amber-300'
              : 'bg-white/10 text-zinc-300 hover:bg-white/15'
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${showSavedOnly ? 'fill-amber-300' : ''}`} />
          <span>Saved</span>
        </button>
      </div>

      {/* Language Picker Row */}
      <div className="mx-4 flex items-center gap-2 rounded-2xl bg-[#1e2025] p-1.5">
        <select
          value={sourceLang}
          onChange={(e) => setSourceLang(e.target.value)}
          aria-label="Source language"
          className="min-w-0 flex-1 cursor-pointer rounded-xl bg-transparent px-2.5 py-2 text-center text-[13px] font-semibold text-[#8ab4f8] outline-none"
        >
          {SOURCE_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code} className="bg-[#1e2025] text-white">
              {lang.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleSwapLanguages}
          aria-label="Swap languages"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-zinc-200 transition-colors hover:bg-white/20 active:scale-95"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>

        <select
          value={targetLang}
          onChange={(e) => setTargetLang(e.target.value)}
          aria-label="Target language"
          className="min-w-0 flex-1 cursor-pointer rounded-xl bg-transparent px-2.5 py-2 text-center text-[13px] font-semibold text-[#8ab4f8] outline-none"
        >
          {TARGET_LANGUAGES.map((lang) => (
            <option key={lang.code} value={lang.code} className="bg-[#1e2025] text-white">
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Scrollable Body */}
      <div className="no-scrollbar mt-3 flex-1 space-y-3 overflow-y-auto px-4 pb-3">
        {/* Input Card */}
        <div className="rounded-[22px] bg-[#1e2025] p-4">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-[11.5px] font-semibold text-zinc-400">
              {sourceLang === 'auto' && detectedLang
                ? `Detected: ${langName(detectedLang)}`
                : langName(sourceLang)}
            </span>
            <div className="flex items-center gap-1.5">
              {inputText.trim() && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      handleSpeak(
                        inputText,
                        sourceLang === 'auto' ? detectedLang ?? 'en' : sourceLang
                      )
                    }
                    aria-label="Listen to source text"
                    className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <Volume2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setInputText('')}
                    aria-label="Clear text"
                    className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>

          <textarea
            rows={3}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enter text to translate..."
            className="w-full resize-none bg-transparent text-[17px] leading-snug text-white outline-none placeholder:text-zinc-500"
          />

          {/* Quick Language Pair Chips */}
          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5">
            {[
              { sl: 'de', tl: 'ko', label: 'DE → KO' },
              { sl: 'ko', tl: 'de', label: 'KO → DE' },
              { sl: 'pt', tl: 'de', label: 'PT → DE' },
              { sl: 'pt', tl: 'ko', label: 'PT → KO' },
              { sl: 'en', tl: 'ko', label: 'EN → KO' },
            ].map((pair) => (
              <button
                key={pair.label}
                type="button"
                onClick={() => {
                  setSourceLang(pair.sl);
                  setTargetLang(pair.tl);
                }}
                className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold transition-colors ${
                  sourceLang === pair.sl && targetLang === pair.tl
                    ? 'bg-[#4285f4]/25 text-[#8ab4f8]'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10'
                }`}
              >
                {pair.label}
              </button>
            ))}
          </div>
        </div>

        {/* Translation Output Card */}
        {(inputText.trim() || translatedText) && (
          <div className="rounded-[22px] border border-[#4285f4]/35 bg-[#17253d] p-4">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11.5px] font-semibold text-[#8ab4f8]">
                {langName(targetLang)}
              </span>
              <div className="flex items-center gap-1">
                {translatedText && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSpeak(translatedText, targetLang)}
                      aria-label="Listen to translation"
                      className="rounded-full p-1.5 text-[#8ab4f8] hover:bg-white/10"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopy}
                      aria-label="Copy translation"
                      className="rounded-full p-1.5 text-[#8ab4f8] hover:bg-white/10"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  </>
                )}
              </div>
            </div>

            {loading ? (
              <p className="py-2 text-[14px] text-zinc-300">Translating...</p>
            ) : errorMsg ? (
              <p className="py-1 text-[13px] text-rose-300">{errorMsg}</p>
            ) : (
              <>
                <p className="text-[18px] leading-snug font-medium text-white">
                  {translatedText}
                </p>
                {romanization && (
                  <p className="mt-1.5 text-[12.5px] text-[#a8c7fa]">
                    {romanization}
                  </p>
                )}
              </>
            )}
          </div>
        )}

        {/* History / Saved Phrases */}
        <div>
          <div className="mb-2 flex items-center gap-1.5 px-1 text-[11.5px] font-semibold text-zinc-400 uppercase">
            <History className="h-3.5 w-3.5" />
            <span>{showSavedOnly ? 'Saved Phrases' : 'Recent Translations'}</span>
          </div>
          {visibleHistory.length === 0 ? (
            <p className="rounded-2xl bg-[#1e2025]/60 px-4 py-4 text-center text-[12.5px] text-zinc-500">
              {showSavedOnly
                ? 'Star any translation to save it here.'
                : 'Type above to translate between languages.'}
            </p>
          ) : (
            <div className="space-y-2">
              {visibleHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-2 rounded-2xl bg-[#1e2025] px-3.5 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSourceLang(item.sourceLang);
                      setTargetLang(item.targetLang);
                      setInputText(item.sourceText);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="text-[10.5px] font-semibold text-[#8ab4f8] uppercase">
                      {item.sourceLang} → {item.targetLang}
                    </p>
                    <p className="truncate text-[13px] text-zinc-300">
                      {item.sourceText}
                    </p>
                    <p className="truncate text-[13.5px] font-semibold text-white">
                      {item.translatedText}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStarHistory(item.id)}
                    aria-label="Save translation"
                    className="p-1.5 text-zinc-400 hover:text-amber-300"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        item.starred ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
