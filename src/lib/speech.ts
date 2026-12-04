export type SpeechHandle = {
  supported: boolean;
  start: (opts: { accent: string; onPartial: (t: string) => void; onResult: (t: string) => void; onError: (e: string) => void; onEnd: () => void }) => void;
  stop: () => void;
  abort: () => void;
};

export function createRecognizer(): SpeechHandle | null {
  if (typeof window === 'undefined') return null;
  const W = window as any;
  const Ctor = W.SpeechRecognition || W.webkitSpeechRecognition;
  if (!Ctor) return null;

  let rec: any = null;
  let stopped = false;

  return {
    supported: true,
    start({ accent, onPartial, onResult, onError, onEnd }) {
      try {
        rec = new Ctor();
      } catch {
        onError('init');
        return;
      }
      rec.lang = accent || 'en-US';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let finalText = '';

      rec.onresult = (e: any) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i];
          if (r.isFinal) finalText += r[0].transcript;
          else interim += r[0].transcript;
        }
        if (interim) onPartial(interim);
        if (finalText) onPartial(finalText);
      };
      rec.onerror = (e: any) => {
        stopped = true;
        onError(e?.error || 'error');
      };
      rec.onend = () => {
        if (!stopped) onEnd();
        if (finalText) onResult(finalText.trim());
      };
      try {
        rec.start();
      } catch {
        onError('start');
      }
    },
    stop() {
      try {
        rec?.stop();
      } catch {}
    },
    abort() {
      stopped = true;
      try {
        rec?.abort();
      } catch {}
    },
  };
}

export function speechSupported() {
  if (typeof window === 'undefined') return false;
  const W = window as any;
  return Boolean(W.SpeechRecognition || W.webkitSpeechRecognition);
}

let cachedVoices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

if (typeof window !== 'undefined' && window.speechSynthesis) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export function speak(
  text: string,
  opts: { accent?: string; speed?: number; onEnd?: () => void; onStart?: () => void } = {},
) {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    opts.onEnd?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel();
  if (!cachedVoices.length) loadVoices();
  const utt = new SpeechSynthesisUtterance(text);
  const lang = opts.accent || 'en-US';
  const preferred = cachedVoices.filter((v) => v.lang?.replace('_', '-').toLowerCase().startsWith(lang.toLowerCase()));
  const english = cachedVoices.filter((v) => /^en[-_]/i.test(v.lang));
  const voice =
    preferred.find((v) => /google|natural|samantha|daniel|serena|kate|arthur/i.test(v.name)) ||
    preferred[0] ||
    english[0];
  if (voice) utt.voice = voice;
  utt.lang = lang;
  utt.rate = opts.speed ?? 0.95;
  utt.pitch = 1;
  utt.onstart = () => opts.onStart?.();
  utt.onend = () => opts.onEnd?.();
  utt.onerror = () => opts.onEnd?.();
  try {
    synth.speak(utt);
  } catch {
    opts.onEnd?.();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel();
}

export const TTS_AVAILABLE = typeof window !== 'undefined' && 'speechSynthesis' in window;
