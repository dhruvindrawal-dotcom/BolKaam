export type RecognitionResultHandler = (transcript: string, isFinal: boolean) => void;
export type RecognitionErrorHandler = (code: string, messageHi: string) => void;

export class SpeechRecognitionService {
  private recognition: any = null;
  public isSupported(): boolean {
    return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
  }
  public start(lang = 'hi-IN', onResult: RecognitionResultHandler, onError: RecognitionErrorHandler, onEnd?: () => void) {
    if (!this.isSupported()) {
      onError('unsupported', 'Aapke browser mein voice recognition uplabdh nahi hai. Neeche likhkar ya button dabakar use karein.');
      return;
    }
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SR();
    this.recognition.lang = lang;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;
    this.recognition.onresult = (event: any) => {
      let text = '';
      let isFinal = false;
      for (let i = event.resultIndex; i < event.results.length; i++) {
        text += event.results[i][0].transcript;
        if (event.results[i].isFinal) isFinal = true;
      }
      onResult(text.trim(), isFinal);
    };
    this.recognition.onerror = (event: any) => {
      const code = event.error || 'unknown';
      const msg = code === 'not-allowed'
        ? 'Microphone ki anumati nahi mili. Browser settings mein mic allow karein ya neeche likhkar batayein.'
        : 'Awaaz saaf sunai nahi di. Kripya dobara boliye.';
      onError(code, msg);
    };
    this.recognition.onend = () => onEnd?.();
    this.recognition.start();
  }
  public stop() {
    this.recognition?.stop?.();
  }
}
