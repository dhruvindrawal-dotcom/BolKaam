export class SpeechSynthesisService {
  public speak(text: string, lang = 'hi-IN', onStart?: () => void, onEnd?: () => void): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.96;
    const voices = window.speechSynthesis.getVoices();
    const hiVoice = voices.find((v) => v.lang.toLowerCase().includes('hi')) || voices.find((v) => v.lang.toLowerCase().includes('en-in'));
    if (hiVoice) utter.voice = hiVoice;
    utter.onstart = () => onStart?.();
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  }
  public stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}
