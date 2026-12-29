import { useState } from "react";
import type { DemoStudent } from "../../types/ui";
import { BigButton } from "../../components/ui/BigButton";
import { FeedbackMessage } from "../../components/ui/FeedbackMessage";
import { Icon } from "../../components/ui/Icon";
import { StudentAvatar } from "../../components/ui/StudentAvatar";
import { VisualCard } from "../../components/ui/VisualCard";
interface Props {student:DemoStudent;onUnlock:()=>void;onBack:()=>void;}
type Mode="pin"|"picture";
const digits=["١","٢","٣","٤","٥","٦","٧","٨","٩","مسح","٠","⌫"];
const map:Record<string,string>={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9"};
export function StudentUnlockPage({student,onUnlock,onBack}:Props){
 const [mode,setMode]=useState<Mode>("pin"),[pin,setPin]=useState(""),[message,setMessage]=useState("");
 function submit(){if(pin==="1234"){setMessage("");onUnlock();}else setMessage("رمز العرض هو ١٢٣٤. حاول مرة أخرى.");}
 function press(value:string){setMessage("");if(value==="مسح"){setPin("");return;}if(value==="⌫"){setPin(x=>x.slice(0,-1));return;}if(pin.length<4&&map[value])setPin(x=>x+map[value]);}
 return <section className="unlock-page">
  <button type="button" className="text-back-button" onClick={onBack}><Icon name="arrow-left" size={19}/> تغيير الطالب</button>
  <div className="unlock-profile"><StudentAvatar student={student} size="medium"/><div><span className="section-kicker">ملف عرض توضيحي</span><h1>{student.displayName}</h1><p>{student.gradeLabel}</p></div></div>
  <div className="unlock-card"><div className="page-heading page-heading--compact"><h2>كيف تريد فتح البطاقة؟</h2><p>اختر طريقة المتابعة في هذا العرض.</p></div>
   <div className="unlock-tabs" role="group" aria-label="طريقة المتابعة"><button type="button" aria-pressed={mode==="pin"} className={mode==="pin"?"is-active":""} onClick={()=>{setMode("pin");setMessage("");}}><Icon name="lock" size={20}/> رمز الدخول</button><button type="button" aria-pressed={mode==="picture"} className={mode==="picture"?"is-active":""} onClick={()=>{setMode("picture");setMessage("");}}><Icon name="image" size={20}/> اختيار صورة</button></div>
   {mode==="pin"?<div className="unlock-panel"><p className="pin-label">أدخل أربعة أرقام</p><div className="pin-display" role="status" aria-label={`عدد الأرقام المدخلة ${pin.length} من ٤`}>{Array.from({length:4},(_,i)=><span key={i} className={i<pin.length?"is-filled":""}>{i<pin.length?"●":"○"}</span>)}</div><div className="pin-keypad" role="group" aria-label="لوحة الأرقام">{digits.map(d=><button key={d} type="button" className={d==="مسح"||d==="⌫"?"pin-key pin-key--utility":"pin-key"} onClick={()=>press(d)} aria-label={d==="مسح"?"مسح الرمز كاملاً":d==="⌫"?"حذف آخر رقم":d}>{d}</button>)}</div><p className="pin-hint">رمز الدخول للعرض: <strong>١٢٣٤</strong></p><BigButton className="unlock-submit" onClick={submit} disabled={pin.length!==4}>متابعة</BigButton>{message?<FeedbackMessage variant="gentle">{message}</FeedbackMessage>:null}</div>:<div className="unlock-panel"><p className="pin-label">اختر إحدى الصورتين للمتابعة</p><div className="picture-choice-grid"><VisualCard title="الشمس" description="اختيار توضيحي" icon={<span className="picture-symbol picture-symbol--sun">☀</span>} onClick={onUnlock}/><VisualCard title="النجمة" description="اختيار توضيحي" icon={<span className="picture-symbol picture-symbol--star">★</span>} onClick={onUnlock}/></div><FeedbackMessage variant="info">تُستخدم هذه الخيارات لتوضيح مسار فتح ملف الطالب في النسخة التجريبية.</FeedbackMessage></div>}
  </div><FeedbackMessage variant="gentle">رمز الدخول واختيار الصورة جزء من تجربة العرض، ولا يمثلان نظام حماية أو تحقق فعلياً.</FeedbackMessage>
 </section>;
}
