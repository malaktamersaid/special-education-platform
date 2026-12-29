import { useEffect, useState } from "react";
import { BigButton } from "../../components/ui/BigButton";
import { Icon } from "../../components/ui/Icon";
import type { AdultRole } from "../../types/ui";
interface Props { role: AdultRole; onRoleChange: (role: AdultRole) => void; onExit: () => void; onViewActivities: () => void; }
type Result = { key: string; title: string; stars: number; totalSteps: number; completedAt: string };
const roles: Record<AdultRole,string> = { admin:"مدير المدرسة", teacher:"المعلم", parent:"ولي الأمر" };
const sources = [
 {key:"sinad.handwashing.lastResult",title:"غسل اليدين"},{key:"sinad.teeth.lastResult",title:"غسل الأسنان"},
 {key:"sinad.schoolBag.lastResult",title:"ترتيب الحقيبة المدرسية"},{key:"sinad.alf.lastResult",title:"حرف الألف"},
 {key:"sinad.alf.ba.lastResult",title:"حرف الباء"},{key:"sinad.arabic.meem.lastResult",title:"حرف الميم"},
 {key:"sinad.arabic.seen.lastResult",title:"حرف السين"},{key:"sinad.math.one.lastResult",title:"رقم ١"},
 {key:"sinad.math.two.lastResult",title:"رقم ٢"},{key:"sinad.math.three.lastResult",title:"رقم ٣"},
] as const;
function readResults(): Result[] {
 try { return sources.flatMap(source => {
  const raw=localStorage.getItem(source.key); if(!raw)return [];
  const value=JSON.parse(raw) as {stars?:unknown;totalSteps?:unknown;completedAt?:unknown};
  if(typeof value.stars!=="number"||typeof value.completedAt!=="string"||Number.isNaN(Date.parse(value.completedAt)))return [];
  return [{key:source.key,title:source.title,stars:value.stars,totalSteps:typeof value.totalSteps==="number"?value.totalSteps:0,completedAt:new Date(value.completedAt).toISOString()}];
 }).sort((a,b)=>b.completedAt.localeCompare(a.completedAt)); } catch { return []; }
}
const dateLabel=(value:string)=>new Intl.DateTimeFormat("ar-EG",{dateStyle:"medium",timeStyle:"short"}).format(new Date(value));
export function AdultDashboardPage({role,onRoleChange,onExit,onViewActivities}:Props) {
 const [results,setResults]=useState<Result[]>(readResults);
 useEffect(()=>{const refresh=()=>setResults(readResults());window.addEventListener("storage",refresh);window.addEventListener("focus",refresh);return()=>{window.removeEventListener("storage",refresh);window.removeEventListener("focus",refresh)}},[]);
 const latest=results[0],stars=results.reduce((sum,item)=>sum+item.stars,0);
 return <section className="adult-dashboard">
  <header className="dashboard-header"><div><span className="section-kicker">ملخص التعلّم</span><h1>لوحة {roles[role]}</h1><p>نتائج الأنشطة المكتملة على هذا الجهاز في النسخة التجريبية.</p></div><BigButton variant="quiet" onClick={onExit} leadingIcon={<Icon name="log-out" size={20}/>}>العودة إلى الدخول</BigButton></header>
  <div className="role-switch" role="group" aria-label="اختيار دور العرض">{(["admin","teacher","parent"] as AdultRole[]).map(item=><button type="button" key={item} className={role===item?"is-active":""} aria-pressed={role===item} onClick={()=>onRoleChange(item)}>{roles[item]}</button>)}</div>
  <div className="dashboard-content">
   <div className="dashboard-content__heading"><div><span className="section-kicker">متابعة الأنشطة</span><h2>النتائج المحفوظة محلياً</h2></div><span className="demo-pill">نسخة تجريبية للعرض</span></div>
   <div className="dashboard-stats">
    <div className="dashboard-stat"><span>أنشطة مكتملة</span><strong>{results.length.toLocaleString("ar-EG")}</strong><small>نتائج مسجلة على هذا الجهاز</small></div>
    <div className="dashboard-stat"><span>مجموع النجوم</span><strong>{stars.toLocaleString("ar-EG")}</strong><small>من الأنشطة المكتملة</small></div>
    <div className="dashboard-stat"><span>آخر إتمام</span><strong>{latest?dateLabel(latest.completedAt):"—"}</strong><small>{latest?.title??"لا توجد نتائج بعد"}</small></div>
   </div>
   {results.length ? <div className="dashboard-results"><h3>سجل الإتمام</h3><div className="dashboard-results__table-wrap"><table className="dashboard-results__table"><thead><tr><th>النشاط</th><th>النجوم</th><th>آخر إتمام</th></tr></thead><tbody>{results.map(item=><tr key={item.key}><th scope="row">{item.title}</th><td><span className="dashboard-result-stars">★ {item.stars.toLocaleString("ar-EG")} / {item.totalSteps.toLocaleString("ar-EG")}</span></td><td><time dateTime={item.completedAt}>{dateLabel(item.completedAt)}</time></td></tr>)}</tbody></table></div></div> : <div className="dashboard-empty" role="status"><span className="dashboard-placeholder__icon"><Icon name="book-open" size={36}/></span><h3>لم تُسجّل نتائج بعد</h3><p>جرّب أحد الأنشطة التعليمية، وستظهر هنا أسماء الأنشطة والنجوم ووقت آخر إتمام.</p><BigButton onClick={onViewActivities} leadingIcon={<Icon name="graduation-cap" size={20}/>}>الانتقال إلى الأنشطة</BigButton></div>}
   <p className="dashboard-disclaimer"><Icon name="info" size={18}/> هذه لوحة متابعة تجريبية؛ تقرأ النتائج من المتصفح الحالي فقط، ولا تمثل سجلاً مدرسياً مركزياً.</p>
  </div>
 </section>;
}
