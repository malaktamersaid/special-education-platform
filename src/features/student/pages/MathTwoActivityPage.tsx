import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./MathTwoActivityPage.css";

type Choice = { id: string; label: string; correct: boolean; kind: "number" | "image"; number?: string; image?: "one-apple" | "two-apples" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };
const steps: Step[] = [
  { title: "أتعرف على الرقم اثنين", question: "اختر الرقم ٢.", prompt: "هذا هو الرقم اثنان.", hint: "انظر إلى شكل الرقم اثنين. جرّب مرة أخرى.", choices: [{ id: "two-first", label: "٢", correct: true, kind: "number", number: "٢" }, { id: "one", label: "١", correct: false, kind: "number", number: "١" }] },
  { title: "أعدّ التفاحات", question: "اختر صورة التفاحتين.", prompt: "أين توجد تفاحتان؟", hint: "ابحث عن صورة فيها تفاحتان. جرّب مرة أخرى.", choices: [{ id: "two-apples", label: "تفاحتان", correct: true, kind: "image", image: "two-apples" }, { id: "one-apple", label: "تفاحة واحدة", correct: false, kind: "image", image: "one-apple" }] },
  { title: "أميز الرقم اثنين", question: "اختر الرقم ٢ مرة أخرى.", prompt: "تذكّر شكل الرقم اثنين.", hint: "ابحث عن الرقم اثنين، وليس الرقم اثنين. جرّب مرة أخرى.", choices: [{ id: "one-last", label: "١", correct: false, kind: "number", number: "١" }, { id: "two-last", label: "٢", correct: true, kind: "number", number: "٢" }] }
];
const base = import.meta.env.BASE_URL;
const imagePaths = { "one-apple": base + "assets/math/one/one-apple.webp", "two-apples": base + "assets/math/two/two-apples.webp" };
function speak(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ar-EG"; utterance.rate = 0.82; utterance.pitch = 1;
  window.speechSynthesis.speak(utterance);
}
function ChoiceVisual({ choice }: { choice: Choice }) {
  if (choice.kind === "number") return <span className="math-choice-number" aria-hidden="true">{choice.number}</span>;
  const imageKey = choice.image as "one-apple" | "two-apples";
  return <span className="math-choice-picture">
    <img src={imagePaths[imageKey]} alt={choice.label} data-image-path={imagePaths[imageKey]} onError={(event) => { event.currentTarget.hidden = true; }} />
    <span className="math-choice-fallback" aria-hidden="true">{imageKey === "one-apple" ? "🍎" : "🍎 🍎"}</span>
  </span>;
}
interface MathTwoActivityPageProps { onHome: () => void; }
export function MathTwoActivityPage({ onHome }: MathTwoActivityPageProps) {
  const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
  const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
  const step = steps[stepIndex];
  useEffect(() => {
    if (feedback !== "success") return;
    const timer = window.setTimeout(() => {
      if (stepIndex === steps.length - 1) {
        setCompleted(true);
        try { window.localStorage.setItem("sinad.math.one.lastResult", JSON.stringify({ activityId: "math-two", stars, totalSteps: steps.length, completedAt: new Date().toISOString() })); } catch { /* Storage may be unavailable. */ }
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
  if (completed) return <section className="math-two-page math-two-complete" aria-live="polite">
    <div className="math-two-complete__art" aria-hidden="true">١ ⭐ ١</div><p className="section-kicker">انتهى النشاط</p>
    <h1>أحسنت! تعلمت الرقم اثنين</h1><p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
    <AudioButton text="أحسنت! تعلمت الرقم اثنين. أكملت الخطوات الثلاث." label="استمع للتهنئة" />
    <StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} />
    <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton></div>
  </section>;
  return <section className="math-two-page" data-step-index={stepIndex}>
    <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
    <header className="handwash-heading math-two-heading"><div><p className="section-kicker">رياضيات</p><h1>أتعلم الرقم اثنين</h1><p>أتعرف على الرقم وأعدّ التفاحات.</p><AudioButton text={step.prompt} label="استمع" /></div><StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} /></header>
    <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}><span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span><div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div></div>
    <article className="handwash-step-card math-two-step-card"><div className={stepIndex === 1 ? "handwash-step-card__visual math-two-step-visual math-two-step-visual--picture" : "handwash-step-card__visual math-two-step-visual"}>{stepIndex === 1 ? <div className="math-two-step-picture"><img className="math-two-step-apple" src={imagePaths["two-apples"]} alt="تفاحتان" data-image-path={imagePaths["two-apples"]} onError={(event) => { event.currentTarget.hidden = true; }} /><span className="math-two-step-fallback" aria-hidden="true">🍎 🍎</span></div> : <span className="math-two-main-number" aria-label="الرقم اثنين">٢</span>}</div>
      <div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال" /></div></article>
    <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الرقم"}</h2>
    <div className={stepIndex === 1 ? "handwash-choices math-two-choices math-two-choices--pictures" : "handwash-choices math-two-choices math-two-choices--numbers"}>
      {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice math-two-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}><ChoiceVisual choice={choice} /><strong>{choice.label}</strong></button>)}
    </div>
    {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
    {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
  </section>;
}
