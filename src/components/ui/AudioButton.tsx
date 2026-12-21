import { useState } from "react";
import { Icon } from "./Icon";

interface AudioButtonProps {
  text: string;
  label?: string;
  className?: string;
}

export function AudioButton({ text, label = "استمع للتعليمات", className = "" }: AudioButtonProps) {
  const [status, setStatus] = useState("");

  function speakText() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setStatus("النطق الصوتي غير متاح في هذا المتصفح.");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-EG";
    utterance.rate = 0.88;
    utterance.pitch = 1;
    utterance.onstart = () => setStatus("يتم نطق العبارة الآن.");
    utterance.onend = () => setStatus("انتهى النطق.");
    utterance.onerror = () => setStatus("تعذر تشغيل النطق الصوتي.");
    window.speechSynthesis.speak(utterance);
  }

  return (
    <span className={`audio-button-wrap ${className}`}>
      <button type="button" className="audio-button" onClick={speakText} aria-label={label}>
        <Icon name="volume" size={27} />
        <span>{label}</span>
      </button>
      <span className="sr-only" aria-live="polite">{status}</span>
    </span>
  );
}
