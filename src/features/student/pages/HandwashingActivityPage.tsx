import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";

type PictureKind = "water" | "soap" | "rub" | "rinse" | "towel" | "mud" | "dry";
type Choice = { label: string; picture: PictureKind; correct: boolean };
type Step = { title: string; question: string; picture: PictureKind; choices: [Choice, Choice]; hint: string };

const steps: Step[] = [
  { title: "أبلل يديّ", question: "بماذا أبلل يديّ؟", picture: "water", hint: "ابحث عن الماء الجاري.",
    choices: [{ label: "ماء", picture: "water", correct: true }, { label: "منشفة", picture: "towel", correct: false }] },
  { title: "أضع الصابون", question: "ماذا أضع على يديّ؟", picture: "soap", hint: "الصابون يساعد على تنظيف اليدين.",
    choices: [{ label: "صابون", picture: "soap", correct: true }, { label: "تراب", picture: "mud", correct: false }] },
  { title: "أفرك يديّ", question: "ماذا أفعل بالصابون؟", picture: "rub", hint: "أفرك راحتي يديّ معاً.",
    choices: [{ label: "أفرك يديّ", picture: "rub", correct: true }, { label: "أجفف يديّ", picture: "towel", correct: false }] },
  { title: "أشطف يديّ", question: "كيف أزيل الصابون؟", picture: "rinse", hint: "أستخدم الماء لإزالة الصابون.",
    choices: [{ label: "ماء", picture: "rinse", correct: true }, { label: "صابون أكثر", picture: "soap", correct: false }] },
  { title: "أجفف يديّ", question: "بماذا أجفف يديّ؟", picture: "towel", hint: "المنشفة النظيفة تجفف يديّ.",
    choices: [{ label: "منشفة", picture: "towel", correct: true }, { label: "ماء", picture: "water", correct: false }] },
];

function Picture({ kind, large = false }: { kind: PictureKind; large?: boolean }) {
  const stroke = "#56796B";
  return <svg className={large ? "handwash-picture handwash-picture--large" : "handwash-choice-picture"} viewBox="0 0 180 140" role="img" aria-label={kind === "water" || kind === "rinse" ? "ماء جارٍ" : kind === "soap" ? "صابون" : kind === "rub" ? "يدان تتلامسان" : kind === "towel" || kind === "dry" ? "منشفة" : "تراب"}>
    {(kind === "water" || kind === "rinse") && <><path d="M24 25h132M40 25v16m35-16v16m35-16v16m35-16v16" stroke="#789DB4" strokeWidth="8" strokeLinecap="round"/><path d="M40 53q-12 18 0 26q12-8 0-26m35 0q-12 18 0 26q12-8 0-26m35 0q-12 18 0 26q12-8 0-26m35 0q-12 18 0 26q12-8 0-26" fill="#B9DDED"/><path d="M35 98q55 22 110 0" fill="none" stroke="#789DB4" strokeWidth="7" strokeLinecap="round"/></>}
    {kind === "soap" && <><rect x="40" y="46" width="100" height="72" rx="20" fill="#DDEBE3" stroke={stroke} strokeWidth="4"/><rect x="65" y="28" width="50" height="22" rx="8" fill="#B8D4C4" stroke={stroke} strokeWidth="4"/><path d="M65 80h50" stroke={stroke} strokeWidth="5" strokeLinecap="round"/><circle cx="90" cy="65" r="7" fill="#FFFFFF"/></>}
    {kind === "rub" && <><path d="M28 94c-3-17 6-32 19-32l18 12V40c0-10 15-10 15 0v26V28c0-10 15-10 15 0v38V38c0-10 15-10 15 0v31l8-12c7-9 19-1 14 9l-16 29c-7 13-19 18-35 15l-31-6c-12-2-20-8-22-18z" fill="#F1CFB5" stroke="#9A705A" strokeWidth="3"/><path d="M40 20q15-14 30 0m35 0q15-14 30 0" fill="none" stroke="#8DB9A0" strokeWidth="5" strokeLinecap="round"/></>}
    {kind === "towel" || kind === "dry" ? <><rect x="28" y="25" width="124" height="92" rx="15" fill="#E1EDF5" stroke="#789DB4" strokeWidth="4"/><path d="M48 44v54m22-54v54m22-54v54m22-54v54" stroke="#A7C4D7" strokeWidth="4" strokeLinecap="round"/><path d="M28 52h124" stroke="#789DB4" strokeWidth="3"/></> : null}
    {kind === "mud" && <><path d="M20 100q25-30 48-7q24-35 49-5q24-25 43 4v30H20z" fill="#B99A79"/><circle cx="58" cy="80" r="8" fill="#9C7D60"/><circle cx="112" cy="83" r="6" fill="#9C7D60"/></>}
  </svg>;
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

interface HandwashingActivityPageProps {
  onHome: () => void;
}

export function HandwashingActivityPage({ onHome }: HandwashingActivityPageProps) {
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
          window.localStorage.setItem("sinad.handwashing.lastResult", JSON.stringify({
            activityId: "handwashing", stars: stars, totalSteps: steps.length,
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
    <section className="handwash-page handwash-complete" aria-live="polite">
      <div className="handwash-complete__art"><span>🌟</span><span>👏</span><span>🌟</span></div>
      <p className="section-kicker">انتهى النشاط</p>
      <h1>أحسنت! يداك نظيفتان</h1>
      <p className="handwash-complete__copy">تعلمت خطوات غسل اليدين كلها.</p>
      <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`} />
      <div className="handwash-complete__actions">
        <BigButton onClick={replay} leadingIcon={<Icon name="refresh-cw" size={22} />}>العب مرة أخرى</BigButton>
        <BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton>
      </div>
    </section>
  );

  return (
    <section className="handwash-page">
      <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-right" size={20} /> العودة للرئيسية</button>
      <header className="handwash-heading">
        <div><p className="section-kicker">مهارات حياتية</p><h1>أتعلم غسل اليدين</h1><p>خطوة صغيرة، ويدان نظيفتان!</p></div>
        <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`} />
      </header>
      <div className="handwash-progress" aria-label={`الخطوة ${(stepIndex + 1).toLocaleString("ar-EG")} من ${steps.length.toLocaleString("ar-EG")}`}>
        <span>الخطوة { (stepIndex + 1).toLocaleString("ar-EG") } من { steps.length.toLocaleString("ar-EG") }</span>
        <div><span style={{ width: `${((stepIndex + 1) / steps.length) * 100}%` }} /></div>
      </div>
      <article className="handwash-step-card">
        <div className="handwash-step-card__visual"><Picture kind={step.picture} large /></div>
        <div className="handwash-step-card__content">
          <span className="handwash-step-number">الخطوة { (stepIndex + 1).toLocaleString("ar-EG") }</span>
          <h2>{step.title}</h2>
          <p className="handwash-question">{step.question}</p>
          <AudioButton text={step.question} label="استمع للسؤال" />
        </div>
      </article>
      <h2 className="handwash-choices-title">اختر الصورة الصحيحة</h2>
      <div className="handwash-choices">
        {step.choices.map((choice) => <button type="button" key={choice.label} className="handwash-choice" onClick={() => choose(choice)} disabled={feedback === "success"}>
          <Picture kind={choice.picture} />
          <strong>{choice.label}</strong>
        </button>)}
      </div>
      {feedback === "success" ? <FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage> : null}
      {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة"> {step.hint} جرّب مرة أخرى، أنت تستطيع!</FeedbackMessage> : null}
    </section>
  );
}
