import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./TeethBrushingActivityPage.css";

type PictureId = "toothpaste" | "brushing" | "rinsing" | "smile";
type Choice = { id: PictureId; label: string; correct: boolean };
type Step = { title: string; question: string; hint: string; picture: PictureId; choices: [Choice, Choice] };

const steps: Step[] = [
  { title: "أضع المعجون على الفرشاة", question: "أين أضع معجون الأسنان؟", hint: "ابحث عن المعجون فوق فرشاة الأسنان.", picture: "toothpaste",
    choices: [{ id: "toothpaste", label: "معجون على الفرشاة", correct: true }, { id: "rinsing", label: "المضمضة بالماء", correct: false }] },
  { title: "أغسل أسناني بالفرشاة", question: "كيف أنظف أسناني؟", hint: "أستخدم فرشاة الأسنان لتنظيف أسناني.", picture: "brushing",
    choices: [{ id: "smile", label: "ابتسامة بأسنان نظيفة", correct: false }, { id: "brushing", label: "تنظيف الأسنان بالفرشاة", correct: true }] },
  { title: "أتمضمض بالماء", question: "ماذا أفعل بعد تنظيف أسناني؟", hint: "أستخدم الماء للمضمضة.", picture: "rinsing",
    choices: [{ id: "rinsing", label: "المضمضة بالماء", correct: true }, { id: "toothpaste", label: "وضع المعجون على الفرشاة", correct: false }] },
  { title: "أبتسم بأسناني النظيفة", question: "كيف تبدو أسناني بعد التنظيف؟", hint: "ابحث عن ابتسامة بأسنان نظيفة.", picture: "smile",
    choices: [{ id: "brushing", label: "تنظيف الأسنان بالفرشاة", correct: false }, { id: "smile", label: "ابتسامة بأسنان نظيفة", correct: true }] },
];

const assets: Record<PictureId, { file: string; alt: string; fallback: string }> = {
  toothpaste: { file: "step-1-toothpaste.webp", alt: "وضع معجون الأسنان على الفرشاة", fallback: "🪥" },
  brushing: { file: "step-2-brushing.webp", alt: "غسل الأسنان بفرشاة الأسنان", fallback: "🦷" },
  rinsing: { file: "step-3-rinsing.webp", alt: "المضمضة بالماء", fallback: "💧" },
  smile: { file: "step-4-smile.webp", alt: "ابتسامة بأسنان نظيفة", fallback: "😁" },
};
const imageUrl = (id: PictureId) => `${import.meta.env.BASE_URL}assets/teeth/${assets[id].file}`;

function Picture({ id, large = false }: { id: PictureId; large?: boolean }) {
  const asset = assets[id];
  return <span className={large ? "teeth-picture teeth-picture--large" : "teeth-picture teeth-picture--choice"}>
    <img src={imageUrl(id)} alt={asset.alt} data-asset={asset.file} loading="eager" decoding="async"
      onError={(event) => { event.currentTarget.hidden = true; }} />
    <span className="teeth-picture__fallback" aria-hidden="true">{asset.fallback}</span>
  </span>;
}

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-EG";
  utterance.rate = 0.82;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

export function TeethBrushingActivityPage({ onHome }: { onHome: () => void }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"success" | "hint" | null>(null);
  const [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];

  useEffect(() => {
    if (feedback !== "success") return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setCompleted(true);
        try {
          window.localStorage.setItem("sinad.teeth.lastResult", JSON.stringify({
            activityId: "teeth-brushing", stars, totalSteps: steps.length,
            completedAt: new Date().toISOString(),
          }));
        } catch { /* Storage may be unavailable in private browsing. */ }
      } else {
        setStepIndex((current) => current + 1);
        setFeedback(null);
      }
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [feedback, stepIndex, stars]);

  function choose(choice: Choice) {
    if (feedback === "success" || completed) return;
    if (choice.correct) {
      setStars((count) => count + 1);
      setFeedback("success");
      speak("أحسنت! إجابة صحيحة. نجمة جميلة لك.");
    } else {
      setFeedback("hint");
      speak("لا بأس. حاول مرة أخرى.");
    }
  }

  function replay() {
    setStepIndex(0);
    setStars(0);
    setFeedback(null);
    setCompleted(false);
  }

  if (completed) return (
    <section className="teeth-page teeth-complete handwash-complete" aria-live="polite">
      <div className="teeth-complete__art" aria-hidden="true">🦷 ⭐ 😁</div>
      <p className="section-kicker">انتهى النشاط</p>
      <h1>أحسنت! أسنانك نظيفة</h1>
      <p className="handwash-complete__copy">تعلمت خطوات غسل الأسنان كلها.</p>
      <AudioButton text="أحسنت! أسنانك نظيفة. تعلمت خطوات غسل الأسنان كلها." label="استمع للتهنئة" />
      <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`} />
      <div className="handwash-complete__actions">
        <BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton>
        <BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للقسم</BigButton>
      </div>
    </section>
  );

  return (
    <section className="teeth-page handwash-page" data-step-index={stepIndex}>
      <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للقسم</button>
      <header className="handwash-heading teeth-heading">
        <div><p className="section-kicker">مهارات حياتية</p><h1>أتعلم غسل أسناني</h1><p>أعتني بأسناني خطوة خطوة.</p><AudioButton text="هيّا نتعلم غسل الأسنان." label="استمع للبداية" /></div>
        <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`} />
      </header>
      <div className="handwash-progress" aria-label={`الخطوة ${(stepIndex + 1).toLocaleString("ar-EG")} من ٤`}>
        <span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٤</span>
        <div><span style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} /></div>
      </div>
      <article className="handwash-step-card teeth-step-card">
        <div className="handwash-step-card__visual teeth-step-visual"><Picture id={step.picture} large /></div>
        <div className="handwash-step-card__content">
          <span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span>
          <h2>{step.title}</h2>
          <p className="handwash-question">{step.question}</p>
          <AudioButton text={step.question} label="أعد سماع السؤال" />
        </div>
      </article>
      <h2 className="handwash-choices-title">اختر الصورة الصحيحة</h2>
      <div className="handwash-choices teeth-choices">
        {step.choices.map((choice) => (
          <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice teeth-choice"
            onClick={() => choose(choice)} disabled={feedback === "success"}>
            <Picture id={choice.id} />
            <strong>{choice.label}</strong>
          </button>
        ))}
      </div>
      {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
      {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} جرّب مرة أخرى، أنت تستطيع! <AudioButton text={step.hint + " جرّب مرة أخرى، أنت تستطيع!"} label="استمع للتلميح" /></FeedbackMessage> : null}
    </section>
  );
}
