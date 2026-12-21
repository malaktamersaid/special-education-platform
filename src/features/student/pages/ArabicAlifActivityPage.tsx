import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./ArabicAlifActivityPage.css";
type Choice = { id: string; label: string; correct: boolean; kind: "letter" | "image"; letter?: string; image?: "lion" | "ball" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };
const steps: Step[] = [
{ title: "أتعرف على حرف الألف", question: "اختر حرف الألف.", prompt: "هذا حرف الألف. اسمه ألف.", hint: "انظر إلى شكل حرف الألف. جرّب مرة أخرى.", choices: [{ id: "alif-first", label: "أ", correct: true, kind: "letter", letter: "أ" }, { id: "baa", label: "ب", correct: false, kind: "letter", letter: "ب" }] },
{ title: "أبحث عن صوت الألف", question: "اختر الصورة التي يبدأ اسمها بحرف الألف.", prompt: "أي صورة يبدأ اسمها بحرف الألف؟", hint: "أسد يبدأ بحرف الألف. جرّب مرة أخرى.", choices: [{ id: "lion", label: "أسد", correct: true, kind: "image", image: "lion" }, { id: "ball", label: "كرة", correct: false, kind: "image", image: "ball" }] },
{ title: "أميز حرف الألف", question: "اختر حرف الألف مرة أخرى.", prompt: "تذكّر شكل حرف الألف.", hint: "ابحث عن الحرف الذي يشبه العمود المستقيم وله همزة. جرّب مرة أخرى.", choices: [{ id: "meem", label: "م", correct: false, kind: "letter", letter: "م" }, { id: "alif-last", label: "أ", correct: true, kind: "letter", letter: "أ" }] }
];
const base = import.meta.env.BASE_URL;
const lionImagePath = base + "assets/arabic/alf/lion.webp";
const ballImagePath = base + "assets/handwashing/wrong-ball.webp";
function speak(text: string) {
 if (!("speechSynthesis" in window)) return;
 window.speechSynthesis.cancel();
 const utterance = new SpeechSynthesisUtterance(text);
 utterance.lang = "ar-EG"; utterance.rate = 0.82; utterance.pitch = 1;
 window.speechSynthesis.speak(utterance);
}
function ChoiceVisual({ choice }: { choice: Choice }) {
 if (choice.kind === "letter") return <span className="alf-choice-letter" aria-hidden="true">{choice.letter}</span>;
 if (choice.image === "ball") return <img className="alf-choice-image" src={ballImagePath} alt="كرة" data-image-path={ballImagePath} />;
 return <span className="alf-choice-image alf-choice-image--placeholder" role="img" aria-label="صورة الأسد قيد الإضافة" data-image-path={lionImagePath}>🦁</span>;
}
interface ArabicAlifActivityPageProps { onHome: () => void; }
export function ArabicAlifActivityPage({ onHome }: ArabicAlifActivityPageProps) {
 const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
 const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
 const step = steps[stepIndex];
 useEffect(() => {
  if (feedback !== "success") return;
  const timer = window.setTimeout(() => {
   if (stepIndex === steps.length - 1) {
    setCompleted(true);
    try { window.localStorage.setItem("sinad.alf.lastResult", JSON.stringify({ activityId: "arabic-alf", stars, totalSteps: steps.length, completedAt: new Date().toISOString() })); } catch { /* Storage may be unavailable. */ }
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
 if (completed) return <section className="alf-page alf-complete" aria-live="polite">
  <div className="alf-complete__art" aria-hidden="true">أ ⭐ أ</div><p className="section-kicker">انتهى النشاط</p>
  <h1>أحسنت! تعلمت حرف الألف</h1><p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
  <AudioButton text="أحسنت! تعلمت حرف الألف. أكملت الخطوات الثلاث." label="استمع للتهنئة" />
  <StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} />
  <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton></div>
 </section>;
 return <section className="alf-page" data-step-index={stepIndex}>
  <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
  <header className="handwash-heading alf-heading"><div><p className="section-kicker">لغة عربية</p><h1>أتعلم حرف الألف</h1><p>أتعرف على الحرف وأسمع صوته.</p><AudioButton text={stepIndex === 0 ? "هذا حرف الألف. اسمه ألف." : step.prompt} label="استمع" /></div><StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} /></header>
  <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}><span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span><div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div></div>
  <article className="handwash-step-card alf-step-card"><div className={stepIndex === 1 ? "handwash-step-card__visual alf-step-visual alf-step-visual--picture" : "handwash-step-card__visual alf-step-visual"}>{stepIndex === 1 ? <span className="alf-step-visual__symbol" aria-hidden="true">أ</span> : <span className="alf-main-letter" aria-label="حرف الألف">أ</span>}</div>
   <div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال" /></div></article>
  <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الحرف"}</h2>
  <div className={stepIndex === 1 ? "handwash-choices alf-choices alf-choices--pictures" : "handwash-choices alf-choices alf-choices--letters"}>
   {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice alf-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}><ChoiceVisual choice={choice} /><strong>{choice.label}</strong></button>)}
  </div>
  {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
  {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
 </section>;
}
