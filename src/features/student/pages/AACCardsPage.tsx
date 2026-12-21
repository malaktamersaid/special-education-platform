import { useEffect, useRef, useState } from "react";
import { Icon } from "../../../components/ui/Icon";

type AACCard = {
  id: string;
  label: string;
  speech: string;
  pictogram: string;
  tone: string;
  imageFile: string;
  description: string;
};

const cards: AACCard[] = [
  { id: "want-water", label: "أريد ماء", speech: "أريد ماء", pictogram: "💧", tone: "blue", imageFile: "want-water.webp", description: "كوب ماء" },
  { id: "want-food", label: "أريد أن آكل", speech: "أريد أن آكل", pictogram: "🍽️", tone: "peach", imageFile: "want-food.webp", description: "طبق طعام" },
  { id: "toilet", label: "أريد الحمام", speech: "أريد الحمام", pictogram: "🚻", tone: "mint", imageFile: "toilet.webp", description: "رمز الحمام" },
  { id: "help", label: "أحتاج مساعدة", speech: "أحتاج مساعدة", pictogram: "🤝", tone: "yellow", imageFile: "help.webp", description: "شخصان يتعاونان" },
  { id: "happy", label: "أنا سعيد", speech: "أنا سعيد", pictogram: "😊", tone: "yellow", imageFile: "happy.webp", description: "وجه سعيد" },
  { id: "tired", label: "أنا متعب", speech: "أنا متعب", pictogram: "😴", tone: "purple", imageFile: "tired.webp", description: "وجه متعب" },
  { id: "yes", label: "نعم", speech: "نعم", pictogram: "👍", tone: "mint", imageFile: "yes.webp", description: "إشارة نعم" },
  { id: "no", label: "لا", speech: "لا", pictogram: "🙅", tone: "peach", imageFile: "no.webp", description: "إشارة لا" },
];

interface AACCardsPageProps {
  onHome: () => void;
}

export function AACCardsPage({ onHome }: AACCardsPageProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    window.speechSynthesis?.cancel();
  }, []);

  function selectCard(card: AACCard) {
    setSelectedId(card.id);
    setAnnouncement(`تم اختيار: ${card.label}`);
    if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setSelectedId(null), 850);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(card.speech);
      utterance.lang = "ar-EG";
      utterance.rate = 0.88;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }
  }

  return (
    <section className="aac-page" aria-labelledby="aac-title">
      <button type="button" className="text-back-button aac-back" onClick={onHome}>
        <Icon name="arrow-left" size={20} /> العودة للرئيسية
      </button>
      <header className="aac-heading">
        <p className="section-kicker">بطاقات التواصل</p>
        <h1 id="aac-title">ماذا تريد أن تقول؟</h1>
        <p>اضغط على الصورة لتسمع العبارة.</p>
      </header>
      <div className="aac-grid" aria-label="بطاقات التواصل الثماني">
        {cards.map((card) => (
          <button
            type="button"
            key={card.id}
            className={`aac-card aac-card--${card.tone}${selectedId === card.id ? " is-selected" : ""}`}
            data-card-id={card.id}
            data-image-path={`${import.meta.env.BASE_URL}assets/aac/${card.imageFile}`}
            aria-label={card.label}
            aria-pressed={selectedId === card.id}
            onClick={() => selectCard(card)}
          >
            <span className="aac-card__picture" role="img" aria-label={card.description}>
              <span aria-hidden="true">{card.pictogram}</span>
            </span>
            <strong>{card.label}</strong>
          </button>
        ))}
      </div>
      <p className="aac-announcement" role="status" aria-live="polite">{announcement}</p>
    </section>
  );
}
