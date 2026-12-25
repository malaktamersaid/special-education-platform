import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./ArabicBaActivityPage.css";

type Choice = { id: string; label: string; correct: boolean; kind: "letter" | "image"; letter?: string; image?: "duck" | "fish" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };
const steps: Step[] = [
  { title: "أتعرف على حرف الباء", question: "اختر حرف ب.", prompt: "هذا حرف الباء. اسمه باء.", hint: "انظر إلى شكل حرف ب. جرّب مرة أخرى.", choices: [{ id: "baa-first", label: "ب", correct: true, kind: "letter", letter: "ب" }, { id: "alif", label: "أ", correct: false, kind: "letter", letter: "أ" }] },
  { title: "أبحث عن صوت الباء", question: "اختر صورة البطة.", prompt: "أين صورة البطة؟", hint: "بطة تبدأ بحرف الباء. جرّب مرة أخرى.", choices: [{ id: "duck", label: "بطة", correct: true, kind: "image", image: "duck" }, { id: "fish", label: "سمكة", correct: false, kind: "image", image: "fish" }] },
  { title: "أميز حرف الباء", question: "اختر حرف ب مرة أخرى.", prompt: "تذكّر شكل حرف الباء.", hint: "ابحث عن حرف ب، وله نقطة واحدة أسفله. جرّب مرة أخرى.", choices: [{ id: "alif-last", label: "أ", correct: false, kind: "letter", letter: "أ" }, { id: "baa-last", label: "ب", correct: true, kind: "letter", letter: "ب" }] }
];
const base = import.meta.env.BASE_URL;
const imagePaths = { duck: base + "assets/arabic/ba/duck.webp", fish: base + "assets/arabic/ba/fish.webp" };

function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-EG"; utterance.rate = 0.82; utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}

function ChoiceVisual({ choice }: { choice: Choice }) {
  if (choice.kind === "letter") return <span className="ba-choice-letter" aria-hidden="true">{choice.letter}</span>;
  const image = choice.image === "duck" ? "duck" : "fish";
  const alt = image === "duck" ? "بطة" : "سمكة";
  return <span className="ba-choice-image-wrap">
    <img className="ba-choice-image" src={imagePaths[image]} alt={alt} data-image-path={imagePaths[image]} onError={(event) => { event.currentTarget.style.display = "none"; const placeholder = event.currentTarget.nextElementSibling as HTMLElement | null; if (placeholder) placeholder.style.display = "grid"; }} />
    <span className="ba-choice-image-placeholder" aria-hidden="true">{image === "duck" ? "🦆" : "🐟"}</span>
  </span>;
}

interface ArabicBaActivityPageProps { onHome: () => void; }
export function ArabicBaActivityPage({ onHome }: ArabicBaActivityPageProps) {
  const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];
  useEffect(() => {
    if (feedback !== "success") return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setCompleted(true);
        try { window.localStorage.setItem("sinad.alf.ba.lastResult", JSON.stringify({ activityId: "arabic-ba", stars, totalSteps: steps.length, completedAt: new Date().toISOString() })); } catch { /* Storage may be unavailable. */ }
      } else { setStepIndex((current) => current + 1); setFeedback(null); }
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [feedback, stepIndex, stars]);
  function choose(choice: Choice) {
    if (feedback === "success" || completed) return;
    if (choice.correct) { setStars((count) => count + 1); setFeedback("success"); speak("أحسنت! إجابة صحيحة. نجمة لك."); }
    else { setFeedback("hint"); speak("لا بأس. حاول مرة أخرى."); }
  }
  function replay() { setStepIndex(0); setStars(0); setFeedback(null); setCompleted(false); }
  if (completed) return <section className="alf-page alf-complete ba-page ba-complete" aria-live="polite">
    <div className="alf-complete__art" aria-hidden="true">ب ⭐ ب</div><p className="section-kicker">انتهى النشاط</p>
    <h1>أحسنت! تعلمت حرف الباء</h1><p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
    <AudioButton text="أحسنت! تعلمت حرف الباء. أكملت الخطوات الثلاث." label="استمع للتهنئة" />
    <StarReward count={3} label="٣ نجوم" />
    <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton></div>
  </section>;
  return <section className="alf-page ba-page" data-step-index={stepIndex}>
    <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
    <header className="handwash-heading alf-heading"><div><p className="section-kicker">لغة عربية — اختيار مؤقت</p><h1>أتعلم حرف الباء</h1><p>أتعرف على الحرف وأسمع صوته.</p><AudioButton text={stepIndex === 0 ? "هذا حرف الباء. اسمه باء." : step.prompt} label="استمع" /></div><StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} /></header>
    <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}><span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span><div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div></div>
    <article className="handwash-step-card alf-step-card"><div className={stepIndex === 1 ? "handwash-step-card__visual alf-step-visual ba-step-visual--picture" : "handwash-step-card__visual alf-step-visual"}>{stepIndex === 1 ? <img className="ba-step-visual__image" src={imagePaths.duck} alt="بطة" data-image-path={imagePaths.duck} /> : <span className="alf-main-letter" aria-label="حرف الباء">ب</span>}</div>
      <div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال" /></div></article>
    <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الحرف"}</h2>
    <div className={stepIndex === 1 ? "handwash-choices alf-choices ba-choices ba-choices--pictures" : "handwash-choices alf-choices ba-choices ba-choices--letters"}>
      {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice alf-choice ba-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}><ChoiceVisual choice={choice} /><strong>{choice.label}</strong></button>)}
    </div>
    {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
    {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
  </section>;
}
