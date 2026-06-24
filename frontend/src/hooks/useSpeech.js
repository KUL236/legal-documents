import { useCallback, useEffect, useState } from 'react';

function detectSpeechLanguage(text, preferredLanguage) {
  return preferredLanguage === 'hi' || /[\u0900-\u097F]/.test(text)
    ? 'hi-IN'
    : 'en-IN';
}

export default function useSpeech() {
  const [speakingId, setSpeakingId] = useState(null);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
  }, []);

  const speak = useCallback((text, preferredLanguage = 'en', id = 'default') => {
    if (!text || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = detectSpeechLanguage(text, preferredLanguage);
    utterance.rate = 0.92;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    window.speechSynthesis.speak(utterance);
    setSpeakingId(id);
  }, []);

  useEffect(() => stop, [stop]);

  return {
    speak,
    stop,
    speakingId,
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window
  };
}
