import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import type { AdultRole } from "../../../types/ui";
interface Props { role:AdultRole; onRoleChange:(role:AdultRole)=>void; onContinue:()=>void; }
const roles:{id:AdultRole;title:string;description:string;icon:"school"|"book"|"user"}[]=[
 {id:"admin",title:"مدير المدرسة",description:"استعراض ملخص المنصة",icon:"school"},
 {id:"teacher",title:"المعلم",description:"استعراض الأنشطة ونتائجها",icon:"book"},
 {id:"parent",title:"ولي الأمر",description:"استعراض رحلة التعلّم",icon:"user"},
];
export function AdultLoginPage({role,onRoleChange,onContinue}:Props){
 return <div className="login-layout">
  <section className="login-intro"><span className="brand-mark brand-mark--large"><Icon name="school" size={34}/></span><p className="eyebrow">منصة التربية الفكرية</p><h1>مساحة هادئة<br/>للتعلّم والنمو</h1><p className="login-intro__copy">واجهة عربية مبسطة تجمع المدرسة والأسرة حول رحلة تعلّم الطفل، خطوة بخطوة.</p><div className="login-intro__note"><Icon name="heart" size={22}/><span>كل طفل يتعلّم بطريقته، وكل خطوة تستحق التشجيع.</span></div></section>
  <section className="login-card" aria-labelledby="adult-login-title"><div className="login-card__topline"><span className="section-kicker">بوابة البالغين</span><span className="demo-pill">نسخة تجريبية للعرض</span></div><h2 id="adult-login-title">مرحباً بك</h2><p className="muted-copy">اختر الدور لاستعراض الواجهة المناسبة.</p>
   <div className="role-options" role="group" aria-label="اختيار الدور">{roles.map(item=><button type="button" key={item.id} className={`role-option ${role===item.id?"is-selected":""}`} aria-pressed={role===item.id} onClick={()=>onRoleChange(item.id)}><span className="role-option__icon"><Icon name={item.icon} size={26}/></span><span className="role-option__text"><strong>{item.title}</strong><small>{item.description}</small></span><span className="role-option__check" aria-hidden="true"><Icon name="check-circle" size={19}/></span></button>)}</div>
   <BigButton className="login-submit" onClick={onContinue} leadingIcon={<Icon name="arrow-left-circle" size={21}/>}>متابعة إلى مساحة العرض</BigButton>
   <FeedbackMessage variant="info" title="توضيح">هذه نسخة تجريبية للعرض؛ لا تتطلب حساباً خارجياً أو تسجيل دخول فعلياً.</FeedbackMessage><p className="login-card__footnote">يمكنك استعراض تدفق اختيار الطالب والأنشطة التعليمية وملخص النتائج.</p>
  </section>
 </div>;
}
