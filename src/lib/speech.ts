/** Client-side helpers for the in-app synthetic training call. */

export function scriptForSpeech(script: string): string {
  return script
    .replace(/^SYNTHETIC VOICE SCRIPT[^\n]*\n*/i, "")
    .replaceAll("{{TRACKING_LINK}}", "")
    .replaceAll("{TRACKING_LINK}", "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/["“”]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function speakTrainingScript(
  text: string,
  onEnd?: () => void,
): SpeechSynthesisUtterance | null {
  if (typeof window === "undefined" || !window.speechSynthesis) {
    onEnd?.();
    return null;
  }

  window.speechSynthesis.cancel();

  // No "this is training" preface — realism first; reveal comes after engagement.
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.96;
  utterance.pitch = 0.9;
  utterance.lang = "en-US";

  const voices = window.speechSynthesis.getVoices();
  const preferred =
    voices.find((v) => /david|mark|guy|matthew|daniel|natural/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en") && /male|english/i.test(v.name)) ||
    voices.find((v) => v.lang.startsWith("en")) ||
    voices[0];
  if (preferred) utterance.voice = preferred;

  utterance.onend = () => onEnd?.();
  utterance.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utterance);
  return utterance;
}

export function stopSpeaking(): void {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
