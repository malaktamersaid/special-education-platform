import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./MathOneActivityPage.css";

type Choice = { id: string; label: string; correct: boolean; kind: "number" | "image"; number?: string; image?: "one-apple" | "three-apples" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };
const steps: Step[] = [
  { title: "أتعرف على الرقم واحد", question: "اختر الرقم ١.", prompt: "هذا هو الرقم واحد.", hint: "انظر إلى شكل الرقم واحد. جرّب مرة أخرى.", choices: [{ id: "one-first", label: "١", correct: true, kind: "number", number: "١" }, { id: "two", label: "٢", correct: false, kind: "number", number: "٢" }] },
  { title: "أعدّ التفاحات", question: "اختر صورة التفاحة الواحدة.", prompt: "أين توجد تفاحة واحدة؟", hint: "ابحث عن صورة فيها تفاحة واحدة فقط. جرّب مرة أخرى.", choices: [{ id: "one-apple", label: "تفاحة واحدة", correct: true, kind: "image", image: "one-apple" }, { id: "three-apples", label: "ثلاث تفاحات", correct: false, kind: "image", image: "three-apples" }] },
  { title: "أميز الرقم واحد", question: "اختر الرقم ١ مرة أخرى.", prompt: "تذكّر شكل الرقم واحد.", hint: "ابحث عن الرقم واحد، وليس الرقم ثلاثة. جرّب مرة أخرى.", choices: [{ id: "three", label: "٣", correct: false, kind: "number", number: "٣" }, { id: "one-last", label: "١", correct: true, kind: "number", number: "١" }] }
];
const base = import.meta.env.BASE_URL;
const imagePaths = { "one-apple": base + "assets/math/one/one-apple.webp", "three-apples": base + "assets/math/one/three-apples.webp" };
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-EG"; utterance.rate = 0.82; utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}
function ChoiceVisual({ choice }: { choice: Choice }) {
  if (choice.kind === "number") return <span className="math-choice-number" aria-hidden="true">{choice.number}</span>;
  const imageKey = choice.image as "one-apple" | "three-apples";
  return <span className="math-choice-picture">
    <img src={imagePaths[imageKey]} alt={choice.label} data-image-path={imagePaths[imageKey]} onError={(event) => { event.currentTarget.hidden = true; }} />
    <span className="math-choice-fallback" aria-hidden="true">{imageKey === "one-apple" ? "🍎" : "🍎 🍎 🍎"}</span>
  </span>;
}
interface MathOneActivityPageProps { onHome: () => void; }
export function MathOneActivityPage({ onHome }: MathOneActivityPageProps) {
  const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];
  useEffect(() => {
    if (feedback !== "success") return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setCompleted(true);
        try { window.localStorage.setItem("sinad.math.one.lastResult", JSON.stringify({ activityId: "math-one", stars, totalSteps: steps.length, completedAt: new Date().toISOString() })); } catch { /* Storage may be unavailable. */ }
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
  if (completed) return <section className="math-one-page math-one-complete" aria-live="polite">
    <div className="math-one-complete__art" aria-hidden="true">١ ⭐ ١</div><p className="section-kicker">انتهى النشاط</p>
    <h1>أحسنت! تعلمت الرقم واحد</h1><p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
    <AudioButton text="أحسنت! تعلمت الرقم واحد. أكملت الخطوات الثلاث." label="استمع للتهنئة" />
    <StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} />
    <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton></div>
  </section>;
  return <section className="math-one-page" data-step-index={stepIndex}>
    <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
    <header className="handwash-heading math-one-heading"><div><p className="section-kicker">رياضيات</p><h1>أتعلم الرقم واحد</h1><p>أتعرف على الرقم وأعدّ التفاحات.</p><AudioButton text={step.prompt} label="استمع" /></div><StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} /></header>
    <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}><span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span><div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div></div>
    <article className="handwash-step-card math-one-step-card"><div className={stepIndex === 1 ? "handwash-step-card__visual math-one-step-visual math-one-step-visual--picture" : "handwash-step-card__visual math-one-step-visual"}>{stepIndex === 1 ? <img className="math-one-step-apple" src={imagePaths["one-apple"]} alt="تفاحة واحدة" data-image-path={imagePaths["one-apple"]} /> : <span className="math-one-main-number" aria-label="الرقم واحد">١</span>}</div>
      <div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال" /></div></article>
    <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الرقم"}</h2>
    <div className={stepIndex === 1 ? "handwash-choices math-one-choices math-one-choices--pictures" : "handwash-choices math-one-choices math-one-choices--numbers"}>
      {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice math-one-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}><ChoiceVisual choice={choice} /><strong>{choice.label}</strong></button>)}
    </div>
    {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
    {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
  </section>;
}
