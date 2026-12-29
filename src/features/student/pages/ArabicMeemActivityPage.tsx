import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./ArabicMeemActivityPage.css";

type Choice = { id: string; label: string; correct: boolean; kind: "letter" | "image"; letter?: string; image?: "banana" | "orange" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };

const steps: Step[] = [
  { title: "أتعرف على حرف الميم", question: "اختر حرف م.", prompt: "هذا حرف الميم. اسمه ميم.", hint: "انظر إلى شكل حرف م. جرّب مرة أخرى.", choices: [{ id: "meem-first", label: "م", correct: true, kind: "letter", letter: "م" }, { id: "baa", label: "ب", correct: false, kind: "letter", letter: "ب" }] },
  { title: "أبحث عن صوت الميم", question: "اختر صورة الموزة.", prompt: "أين صورة الموزة؟", hint: "موزة تبدأ بحرف الميم. جرّب مرة أخرى.", choices: [{ id: "banana", label: "موزة", correct: true, kind: "image", image: "banana" }, { id: "orange", label: "برتقالة", correct: false, kind: "image", image: "orange" }] },
  { title: "أميز حرف الميم", question: "اختر حرف م مرة أخرى.", prompt: "تذكّر شكل حرف الميم.", hint: "ابحث عن حرف م. جرّب مرة أخرى.", choices: [{ id: "baa-last", label: "ب", correct: false, kind: "letter", letter: "ب" }, { id: "meem-last", label: "م", correct: true, kind: "letter", letter: "م" }] }
];

const base = import.meta.env.BASE_URL;
const imagePaths = {
  banana: base + "assets/arabic/meem/banana.webp",
  orange: base + "assets/arabic/meem/orange.webp",
};

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-EG";
  utterance.rate = 0.82;
  utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function ChoiceVisual({ choice }: { choice: Choice }) {
  if (choice.kind === "letter") return <span className="meem-choice-letter" aria-hidden="true">{choice.letter}</span>;
  const image = choice.image === "banana" ? "banana" : "orange";
  const alt = image === "banana" ? "موزة" : "برتقالة";
  return <span className="meem-choice-image-wrap">
    <img className="meem-choice-image" src={imagePaths[image]} alt={alt} data-image-path={imagePaths[image]} onLoad={(event) => { const placeholder = event.currentTarget.nextElementSibling as HTMLElement | null; if (placeholder) placeholder.style.display = "none"; }} onError={(event) => { event.currentTarget.style.display = "none"; const placeholder = event.currentTarget.nextElementSibling as HTMLElement | null; if (placeholder) placeholder.style.display = "grid"; }} />
    <span className="meem-choice-image-placeholder" aria-hidden="true">{image === "banana" ? "🍌" : "🍊"}</span>
  </span>;
}

interface ArabicMeemActivityPageProps { onHome: () => void; }

export function ArabicMeemActivityPage({ onHome }: ArabicMeemActivityPageProps) {
  const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];

  useEffect(() => {
    if (feedback !== "success") return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setCompleted(true);
        try {
          window.localStorage.setItem("sinad.arabic.meem.lastResult", JSON.stringify({
            activityId: "arabic-meem", stars: 3, totalSteps: steps.length, completedAt: new Date().toISOString(),
          }));
        } catch { /* Storage may be unavailable. */ }
      } else {
        setStepIndex((current) => current + 1);
        setFeedback(null);
      }
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [feedback, stepIndex]);

  function choose(choice: Choice) {
    if (feedback === "success" || completed) return;
    if (choice.correct) {
      setStars((count) => count + 1);
      setFeedback("success");
      speak("أحسنت! إجابة صحيحة. نجمة لك.");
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

  if (completed) return <section className="alf-page alf-complete meem-page meem-complete" aria-live="polite">
    <div className="alf-complete__art" aria-hidden="true">م ⭐ م</div>
    <p className="section-kicker">انتهى النشاط</p>
    <h1>أحسنت! تعلمت حرف الميم</h1>
    <p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
    <AudioButton text="أحسنت! تعلمت حرف الميم. أكملت الخطوات الثلاث." label="استمع للتهنئة" />
    <StarReward count={3} label="٣ نجوم" />
    <div className="handwash-complete__actions">
      <BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton>
      <BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton>
    </div>
  </section>;

  return <section className="alf-page ba-page meem-page" data-step-index={stepIndex}>
    <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
    <header className="handwash-heading alf-heading">
      <div>
        <p className="section-kicker">لغة عربية — نشاط تعليمي</p>
        <h1>أتعلم حرف الميم</h1>
        <p>أتعرف على الحرف وأسمع صوته.</p>
        <AudioButton text={stepIndex === 0 ? "هذا حرف الميم. اسمه ميم." : step.prompt} label="استمع" />
      </div>
      <StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} />
    </header>
    <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}>
      <span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span>
      <div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div>
    </div>
    <article className="handwash-step-card alf-step-card">
      <div className={stepIndex === 1 ? "handwash-step-card__visual alf-step-visual meem-step-visual--picture" : "handwash-step-card__visual alf-step-visual"}>
        {stepIndex === 1 ? <span className="meem-step-image-wrap">
          <img className="meem-step-image" src={imagePaths.banana} alt="موزة" data-image-path={imagePaths.banana} onLoad={(event) => { const placeholder = event.currentTarget.nextElementSibling as HTMLElement | null; if (placeholder) placeholder.style.display = "none"; }} onError={(event) => { event.currentTarget.style.display = "none"; const placeholder = event.currentTarget.nextElementSibling as HTMLElement | null; if (placeholder) placeholder.style.display = "grid"; }} />
          <span className="meem-step-image-placeholder" aria-hidden="true">🍌</span>
        </span> : <span className="alf-main-letter meem-main-letter" aria-label="حرف الميم">م</span>}
      </div>
      <div className="handwash-step-card__content">
        <span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span>
        <h2>{step.title}</h2>
        <p className="handwash-question">{step.question}</p>
        <AudioButton text={step.question} label="أعد سماع السؤال" />
      </div>
    </article>
    <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الحرف"}</h2>
    <div className={stepIndex === 1 ? "handwash-choices alf-choices ba-choices meem-choices meem-choices--pictures" : "handwash-choices alf-choices ba-choices meem-choices meem-choices--letters"}>
      {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice alf-choice ba-choice meem-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}>
        <ChoiceVisual choice={choice} /><strong>{choice.label}</strong>
      </button>)}
    </div>
    {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
    {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
  </section>;
}
