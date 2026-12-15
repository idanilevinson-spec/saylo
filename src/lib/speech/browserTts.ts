// Zero-cost audio via the browser's built-in Web Speech API, no API key
// and no file hosting. Used for single words (pronunciation buttons, word
// games) and as the fallback when Azure's neural voice isn't available.
export function speak(text: string, rate = 1, onEnd?: () => void): void {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = rate;
  if (onEnd) {
    utterance.onend = () => onEnd();
    utterance.onerror = () => onEnd();
  }
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function speechSupported(): boolean {
  return typeof window !== "undefined" && !!window.speechSynthesis;
}

// Hebrew, for instructions to children who don't read fluently yet. Only
// with a real Hebrew voice on the device: an English voice reading Hebrew
// letters is worse than silence.
function hebrewVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !window.speechSynthesis) return null;
  return window.speechSynthesis.getVoices().find((v) => /^(he|iw)([-_]|$)/i.test(v.lang)) ?? null;
}

export function hebrewSpeechSupported(): boolean {
  return hebrewVoice() !== null;
}

export function speakHebrew(text: string): void {
  const voice = hebrewVoice();
  if (!voice) return;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang;
  utterance.rate = 0.95;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
