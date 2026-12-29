import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
import "./ArabicSeenActivityPage.css";
type Choice = { id: string; label: string; correct: boolean; kind: "letter" | "image"; letter?: string; image?: "fish" | "duck" };
type Step = { title: string; question: string; prompt: string; hint: string; choices: [Choice, Choice] };
const steps: Step[] = [
{ title: "أتعرف على حرف السين", question: "اختر حرف س.", prompt: "هذا حرف السين. اسمه سين.", hint: "انظر إلى شكل حرف س. جرّب مرة أخرى.", choices: [{ id: "seen-first", label: "س", correct: true, kind: "letter", letter: "س" }, { id: "meem", label: "م", correct: false, kind: "letter", letter: "م" }] },
{ title: "أبحث عن صوت السين", question: "اختر صورة السمكة.", prompt: "أين صورة السمكة؟", hint: "سمكة تبدأ بحرف السين. جرّب مرة أخرى.", choices: [{ id: "fish", label: "سمكة", correct: true, kind: "image", image: "fish" }, { id: "duck", label: "بطة", correct: false, kind: "image", image: "duck" }] },
{ title: "أميز حرف السين", question: "اختر حرف س مرة أخرى.", prompt: "تذكّر شكل حرف السين.", hint: "ابحث عن حرف س. جرّب مرة أخرى.", choices: [{ id: "meem-last", label: "م", correct: false, kind: "letter", letter: "م" }, { id: "seen-last", label: "س", correct: true, kind: "letter", letter: "س" }] }
];
const base = import.meta.env.BASE_URL;
const imagePaths = { fish: base + "assets/arabic/ba/fish.webp", duck: base + "assets/arabic/ba/duck.webp" };
function speak(text: string) {
 if (!("speechSynthesis" in window)) return;
 window.speechSynthesis.cancel();
 const utterance = new SpeechSynthesisUtterance(text);
 utterance.lang = "ar-EG"; utterance.rate = 0.82; utterance.pitch = 1;
 window.speechSynthesis.speak(utterance);
}
function ChoiceVisual({ choice }: { choice: Choice }) {
 if (choice.kind === "letter") return <span className="seen-choice-letter" aria-hidden="true">{choice.letter}</span>;
 const image = choice.image as "fish" | "duck";
 const alt = image === "fish" ? "سمكة" : "بطة";
 return <span className="seen-choice-image-wrap"><img className="seen-choice-image" src={imagePaths[image]} alt={alt} data-image-path={imagePaths[image]} onError={(event) => { event.currentTarget.hidden = true; }} /></span>;
}
interface ArabicSeenActivityPageProps { onHome: () => void; }
export function ArabicSeenActivityPage({ onHome }: ArabicSeenActivityPageProps) {
 const [stepIndex, setStepIndex] = useState(0), [stars, setStars] = useState(0);
 const [feedback, setFeedback] = useState<"success" | "hint" | null>(null), [completed, setCompleted] = useState(false);
 const step = steps[stepIndex];
 useEffect(() => {
  if (feedback !== "success") return;
  const timer = window.setTimeout(() => {
   if (stepIndex === steps.length - 1) {
    setCompleted(true);
    try { window.localStorage.setItem("sinad.arabic.seen.lastResult", JSON.stringify({ activityId: "arabic-seen", stars: 3, totalSteps: steps.length, completedAt: new Date().toISOString() })); } catch { /* Storage may be unavailable. */ }
   } else { setStepIndex((current) => current + 1); setFeedback(null); }
  }, 1250);
  return () => window.clearTimeout(timer);
 }, [feedback, stepIndex]);
 function choose(choice: Choice) {
  if (feedback === "success" || completed) return;
  if (choice.correct) { setStars((count) => count + 1); setFeedback("success"); speak("أحسنت! إجابة صحيحة. نجمة لك."); }
  else { setFeedback("hint"); speak("لا بأس. حاول مرة أخرى."); }
 }
 function replay() { setStepIndex(0); setStars(0); setFeedback(null); setCompleted(false); }
 if (completed) return <section className="alf-page alf-complete seen-page seen-complete" aria-live="polite">
  <div className="alf-complete__art" aria-hidden="true">س ⭐ س</div><p className="section-kicker">انتهى النشاط</p>
  <h1>أحسنت! تعلمت حرف السين</h1><p className="handwash-complete__copy">أكملت الخطوات الثلاث بنجاح.</p>
  <AudioButton text="أحسنت! تعلمت حرف السين. أكملت الخطوات الثلاث." label="استمع للتهنئة" /><StarReward count={3} label="٣ نجوم" />
  <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton></div>
 </section>;
 return <section className="alf-page ba-page seen-page" data-step-index={stepIndex}>
  <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
  <header className="handwash-heading alf-heading"><div><p className="section-kicker">لغة عربية — نشاط تعليمي</p><h1>أتعلم حرف السين</h1><p>أتعرف على الحرف وأسمع صوته.</p><AudioButton text={stepIndex === 0 ? "هذا حرف السين. اسمه سين." : step.prompt} label="استمع" /></div><StarReward count={stars} label={stars.toLocaleString("ar-EG") + " نجوم"} /></header>
  <div className="handwash-progress" aria-label={"الخطوة " + (stepIndex + 1).toLocaleString("ar-EG") + " من ٣"}><span>الخطوة {(stepIndex + 1).toLocaleString("ar-EG")} من ٣</span><div><span style={{ width: (((stepIndex + 1) / steps.length) * 100) + "%" }} /></div></div>
  <article className="handwash-step-card alf-step-card"><div className={stepIndex === 1 ? "handwash-step-card__visual alf-step-visual seen-step-visual--picture" : "handwash-step-card__visual alf-step-visual"}>{stepIndex === 1 ? <span className="seen-step-image-wrap"><img className="seen-step-image" src={imagePaths.fish} alt="سمكة" data-image-path={imagePaths.fish} onError={(event) => { event.currentTarget.hidden = true; }} /></span> : <span className="alf-main-letter seen-main-letter" aria-label="حرف السين">س</span>}</div>
   <div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex + 1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال" /></div>
  </article>
  <h2 className="handwash-choices-title">{stepIndex === 1 ? "اختر الصورة" : "اختر الحرف"}</h2>
  <div className={stepIndex === 1 ? "handwash-choices alf-choices ba-choices seen-choices seen-choices--pictures" : "handwash-choices alf-choices ba-choices seen-choices seen-choices--letters"}>
   {step.choices.map((choice) => <button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice alf-choice ba-choice seen-choice" onClick={() => choose(choice)} disabled={feedback === "success"} aria-pressed={feedback === "success" && choice.correct}><ChoiceVisual choice={choice} /><strong>{choice.label}</strong></button>)}
  </div>
  {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
  {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} <AudioButton text={step.hint} label="استمع للتلميح" /></FeedbackMessage> : null}
 </section>;
}
