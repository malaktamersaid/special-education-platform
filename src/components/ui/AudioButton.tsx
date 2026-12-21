import { useRef, useState } from "react";
import { Icon } from "./Icon";

interface AudioButtonProps {
  text: string;
  label?: string;
  className?: string;
  audioFile?: string;
}

export function AudioButton({ text, label = "استمع للتعليمات", className = "", audioFile }: AudioButtonProps) {
  const [status, setStatus] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  function speakFallback() {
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

  function play() {
    if (typeof window === "undefined") return;
    window.speechSynthesis?.cancel();
    audioRef.current?.pause();
    audioRef.current = null;

    if (!audioFile) {
      speakFallback();
      return;
    }

    const audio = new Audio(`${import.meta.env.BASE_URL}assets/audio/handwashing/${audioFile}`);
    audioRef.current = audio;
    audio.onplay = () => setStatus("يتم تشغيل التسجيل الآن.");
    audio.onended = () => setStatus("انتهى التسجيل.");
    audio.onerror = () => {
      setStatus("التسجيل غير متاح؛ سيتم استخدام النطق الاحتياطي.");
      speakFallback();
    };
    audio.play().catch(() => {
      setStatus("تعذر تشغيل التسجيل؛ سيتم استخدام النطق الاحتياطي.");
      speakFallback();
    });
  }

  return (
    <span className={`audio-button-wrap ${className}`}>
      <button type="button" className="audio-button" onClick={play} aria-label={label}>
        <Icon name="volume" size={27} />
        <span>{label}</span>
      </button>
      <span className="sr-only" aria-live="polite">{status}</span>
    </span>
  );
}
