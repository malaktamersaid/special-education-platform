import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";

type PictureKind = "water" | "soap" | "rub" | "rinse" | "towel" | "wrongDirtyHands" | "wrongToothbrush" | "wrongBall";
type Choice = { label: string; picture: PictureKind; correct: boolean };
type Step = { title: string; question: string; picture: PictureKind; choices: [Choice, Choice]; hint: string; questionAudio: string; hintAudio: string };

const steps: Step[] = [
  { title: "أبلل يديّ", question: "بماذا أبلل يديّ؟", picture: "water", hint: "ابحث عن الماء الجاري.", questionAudio: "q1-wet.mp3", hintAudio: "hint-1-wet.mp3",
    choices: [{ label: "ماء", picture: "water", correct: true }, { label: "منشفة", picture: "wrongToothbrush", correct: false }] },
  { title: "أضع الصابون", question: "ماذا أضع على يديّ؟", picture: "soap", hint: "الصابون يساعد على تنظيف اليدين.", questionAudio: "q2-soap.mp3", hintAudio: "hint-2-soap.mp3",
    choices: [{ label: "صابون", picture: "soap", correct: true }, { label: "تراب", picture: "wrongDirtyHands", correct: false }] },
  { title: "أفرك يديّ", question: "ماذا أفعل بالصابون؟", picture: "rub", hint: "أفرك راحتي يديّ معاً.", questionAudio: "q3-scrub.mp3", hintAudio: "hint-3-scrub.mp3",
    choices: [{ label: "أفرك يديّ", picture: "rub", correct: true }, { label: "أجفف يديّ", picture: "wrongBall", correct: false }] },
  { title: "أشطف يديّ", question: "كيف أزيل الصابون؟", picture: "rinse", hint: "أستخدم الماء لإزالة الصابون.", questionAudio: "q4-rinse.mp3", hintAudio: "hint-4-rinse.mp3",
    choices: [{ label: "ماء", picture: "rinse", correct: true }, { label: "صابون أكثر", picture: "wrongToothbrush", correct: false }] },
  { title: "أجفف يديّ", question: "بماذا أجفف يديّ؟", picture: "towel", hint: "المنشفة النظيفة تجفف يديّ.", questionAudio: "q5-dry.mp3", hintAudio: "hint-5-dry.mp3",
    choices: [{ label: "منشفة", picture: "towel", correct: true }, { label: "ماء", picture: "wrongDirtyHands", correct: false }] },
];

const pictureAssets: Record<PictureKind, { file: string; alt: string }> = {
  water: { file: "step-1-wet.webp", alt: "يدان تحت الماء الجاري" },
  soap: { file: "step-2-soap.webp", alt: "وضع الصابون على اليدين" },
  rub: { file: "step-3-scrub.webp", alt: "فرك اليدين بالصابون" },
  rinse: { file: "step-4-rinse.webp", alt: "شطف اليدين بالماء" },
  towel: { file: "step-5-dry.webp", alt: "تجفيف اليدين بمنشفة" },
  wrongDirtyHands: { file: "wrong-dirty-hands.webp", alt: "يدان متسختان" },
  wrongToothbrush: { file: "wrong-toothbrush.webp", alt: "فرشاة أسنان" },
  wrongBall: { file: "wrong-ball.webp", alt: "كرة" },
};

const imageUrl = (file: string) => `${import.meta.env.BASE_URL}assets/handwashing/${file}`;

function Picture({ kind, large = false }: { kind: PictureKind; large?: boolean }) {
  const asset = pictureAssets[kind];
  return <img
    className={large ? "handwash-picture handwash-picture--large" : "handwash-choice-picture"}
    src={imageUrl(asset.file)}
    alt={asset.alt}
    loading="eager"
    decoding="async"
  />;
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
      playHandwashingAudio("encouragement-correct.mp3", "أحسنت! إجابة صحيحة. نجمة جميلة لك.");
    } else {
      setFeedback("hint");
      playHandwashingAudio("hint-try-again.mp3", "لا بأس. حاول مرة أخرى.");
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
      <div className="handwash-complete__art"><img className="handwash-complete__image" src={imageUrl("complete-clean-hands.webp")} alt="يدان نظيفتان بعد غسل اليدين" /><span>🌟</span><span>👏</span><span>🌟</span></div>
      <p className="section-kicker">انتهى النشاط</p>
      <h1>أحسنت! يداك نظيفتان</h1>
      <p className="handwash-complete__copy">تعلمت خطوات غسل اليدين كلها.</p><AudioButton text="أحسنت! يداك نظيفتان. تعلمت خطوات غسل اليدين كلها." audioFile="complete.mp3" label="استمع للتهنئة" />
      <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`} />
      <div className="handwash-complete__actions">
        <BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22} />}>العب مرة أخرى</BigButton>
        <BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22} />}>العودة للرئيسية</BigButton>
      </div>
    </section>
  );

  return (
    <section className="handwash-page">
      <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20} /> العودة للرئيسية</button>
      <header className="handwash-heading">
        <div><p className="section-kicker">مهارات حياتية</p><h1>أتعلم غسل اليدين</h1><p>خطوة صغيرة، ويدان نظيفتان!</p><AudioButton text="هيّا نغسل أيدينا. أين الماء؟" audioFile="intro.mp3" label="استمع للبداية" /></div>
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
          <AudioButton text={step.question} audioFile={step.questionAudio} label="أعد سماع السؤال" />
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
      {feedback === "hint" ? <FeedbackMessage variant="gentle" title="محاولة جميلة"> {step.hint} جرّب مرة أخرى، أنت تستطيع! <AudioButton text={`${step.hint} جرّب مرة أخرى، أنت تستطيع!`} audioFile={step.hintAudio} label="استمع للتلميح" /></FeedbackMessage> : null}
    </section>
  );
}
