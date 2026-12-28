import { useEffect, useState } from "react";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { StarReward } from "../../../components/ui/StarReward";
type PictureId = "book" | "pencil-case" | "bottle" | "ready";
type Choice = { id: PictureId; label: string; correct: boolean };
type Step = { title: string; question: string; hint: string; picture: PictureId; choices: [Choice, Choice] };
const steps: Step[] = [
 { title:"أضع الكتاب في الحقيبة",question:"ماذا أضع في الحقيبة أولاً؟",hint:"ابحث عن صورة الكتاب الذي أضعه داخل الحقيبة.",picture:"book",choices:[{id:"book",label:"كتاب",correct:true},{id:"bottle",label:"زجاجة الماء",correct:false}] },
 { title:"أضع المقلمة في الحقيبة",question:"ماذا أضع بعد الكتاب؟",hint:"المقلمة تحمل الأقلام وأضعها داخل الحقيبة.",picture:"pencil-case",choices:[{id:"ready",label:"حمل الحقيبة والاستعداد",correct:false},{id:"pencil-case",label:"مقلمة",correct:true}] },
 { title:"أضع زجاجة الماء في جيب الحقيبة",question:"ماذا أضع في جيب الحقيبة؟",hint:"أضع زجاجة الماء في جيب الحقيبة.",picture:"bottle",choices:[{id:"bottle",label:"زجاجة الماء",correct:true},{id:"book",label:"كتاب",correct:false}] },
 { title:"أحمل الحقيبة وأستعد للمدرسة",question:"كيف أكون مستعداً للمدرسة؟",hint:"أحمل حقيبتي بعد ترتيب أغراضي وأستعد للمدرسة.",picture:"ready",choices:[{id:"pencil-case",label:"مقلمة",correct:false},{id:"ready",label:"حقيبة جاهزة للمدرسة",correct:true}] },
];
const assets:Record<PictureId,{file:string;alt:string;fallback:string}> = {
 book:{file:"step-1-book.webp",alt:"وضع الكتاب في الحقيبة",fallback:"📘"},
 "pencil-case":{file:"step-2-pencil-case.webp",alt:"وضع المقلمة في الحقيبة",fallback:"✏️"},
 bottle:{file:"step-3-bottle.webp",alt:"وضع زجاجة الماء في جيب الحقيبة",fallback:"🍼"},
 ready:{file:"step-4-ready.webp",alt:"حمل الحقيبة والاستعداد للمدرسة",fallback:"🎒"},
};
const imageUrl=(id:PictureId)=>`${import.meta.env.BASE_URL}assets/school-bag/${assets[id].file}`;
function Picture({id,large=false}:{id:PictureId;large?:boolean}) {
 const asset=assets[id];
 return <span className={large?"teeth-picture teeth-picture--large":"teeth-picture teeth-picture--choice bag-picture"}>
  <img src={imageUrl(id)} alt={asset.alt} data-asset={asset.file} loading="eager" decoding="async" onError={e=>{e.currentTarget.hidden=true;}}/>
  <span className="teeth-picture__fallback" aria-hidden="true">{asset.fallback}</span>
 </span>;
}
function speak(text:string){if(!("speechSynthesis" in window))return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang="ar-EG";u.rate=.82;u.pitch=1;window.speechSynthesis.speak(u);}
export function SchoolBagActivityPage({onHome}:{onHome:()=>void}) {
 const [stepIndex,setStepIndex]=useState(0),[stars,setStars]=useState(0),[feedback,setFeedback]=useState<"success"|"hint"|null>(null),[completed,setCompleted]=useState(false);
 const step=steps[stepIndex];
 useEffect(()=>{if(feedback!=="success")return;const timer=window.setTimeout(()=>{if(stepIndex===steps.length-1){setCompleted(true);try{window.localStorage.setItem("sinad.schoolBag.lastResult",JSON.stringify({activityId:"school-bag",stars,totalSteps:steps.length,completedAt:new Date().toISOString()}));}catch{/* Storage may be unavailable. */}}else{setStepIndex(x=>x+1);setFeedback(null);}},1250);return()=>window.clearTimeout(timer);},[feedback,stepIndex,stars]);
 function choose(choice:Choice){if(feedback==="success"||completed)return;if(choice.correct){setStars(x=>x+1);setFeedback("success");speak("أحسنت! إجابة صحيحة. نجمة جميلة لك.");}else{setFeedback("hint");speak("لا بأس. حاول مرة أخرى.");}}
 function replay(){setStepIndex(0);setStars(0);setFeedback(null);setCompleted(false);}
 if(completed)return <section className="teeth-page teeth-complete handwash-complete bag-page bag-complete" aria-live="polite">
  <div className="teeth-complete__art" aria-hidden="true">🎒 ⭐ 🏫</div><p className="section-kicker">انتهى النشاط</p><h1>أحسنت! حقيبتك جاهزة</h1>
  <p className="handwash-complete__copy">رتبت حقيبتك واستعددت للمدرسة.</p><AudioButton text="أحسنت! حقيبتك جاهزة. رتبت حقيبتك واستعددت للمدرسة." label="استمع للتهنئة"/>
  <StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`}/>
  <div className="handwash-complete__actions"><BigButton onClick={replay} leadingIcon={<Icon name="sparkles" size={22}/>}>العب مرة أخرى</BigButton><BigButton variant="secondary" onClick={onHome} leadingIcon={<Icon name="home" size={22}/>}>العودة للقسم</BigButton></div>
 </section>;
 return <section className="teeth-page handwash-page bag-page" data-step-index={stepIndex}>
  <button type="button" className="text-back-button" onClick={onHome}><Icon name="arrow-left" size={20}/> العودة للقسم</button>
  <header className="handwash-heading teeth-heading"><div><p className="section-kicker">مهارات حياتية</p><h1>أرتب حقيبتي المدرسية</h1><p>أجهز أغراضي للمدرسة خطوة خطوة.</p><AudioButton text="هيّا نرتب الحقيبة المدرسية." label="استمع للبداية"/></div><StarReward count={stars} label={`${stars.toLocaleString("ar-EG")} نجوم`}/></header>
  <div className="handwash-progress" aria-label={`الخطوة ${(stepIndex+1).toLocaleString("ar-EG")} من ٤`}><span>الخطوة {(stepIndex+1).toLocaleString("ar-EG")} من ٤</span><div><span style={{width:`${((stepIndex+1)/steps.length)*100}%`}}/></div></div>
  <article className="handwash-step-card teeth-step-card"><div className="handwash-step-card__visual teeth-step-visual"><Picture id={step.picture} large/></div><div className="handwash-step-card__content"><span className="handwash-step-number">الخطوة {(stepIndex+1).toLocaleString("ar-EG")}</span><h2>{step.title}</h2><p className="handwash-question">{step.question}</p><AudioButton text={step.question} label="أعد سماع السؤال"/></div></article>
  <h2 className="handwash-choices-title">اختر الصورة الصحيحة</h2><div className="handwash-choices teeth-choices">{step.choices.map(choice=><button type="button" key={choice.id} data-choice-id={choice.id} className="handwash-choice teeth-choice" onClick={()=>choose(choice)} disabled={feedback==="success"}><Picture id={choice.id}/><strong>{choice.label}</strong></button>)}</div>
  {feedback==="success"?<FeedbackMessage variant="success" title="أحسنت!">إجابة صحيحة. حصلت على نجمة ⭐</FeedbackMessage>:null}
  {feedback==="hint"?<FeedbackMessage variant="gentle" title="محاولة جميلة">{step.hint} جرّب مرة أخرى، أنت تستطيع! <AudioButton text={step.hint+" جرّب مرة أخرى، أنت تستطيع!"} label="استمع للتلميح"/></FeedbackMessage>:null}
 </section>;
}
