import { useEffect, useState } from "react";
import type { DemoStudent } from "../../../types/ui";
import { activityResultSources, readActivityResults } from "../../../lib/activityProgress";
import { BigButton } from "../../../components/ui/BigButton";
import { Icon } from "../../../components/ui/Icon";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { StudentAvatar } from "../../../components/ui/StudentAvatar";
import { VisualCard } from "../../../components/ui/VisualCard";

interface StudentHomePageProps {
  student: DemoStudent;
  onExit: () => void;
  onOpenLifeSkills: () => void;
  onOpenAAC: () => void;
  onOpenArabic: () => void;
  onOpenMath: () => void;
}

function SectionIllustration({ kind }: { kind: "hands" | "letter" | "number" | "talk" }) {
  if (kind === "hands") return (
    <svg viewBox="0 0 120 100" role="img" aria-label="يدان تحت الماء والصابون">
      <path d="M17 23c13-12 25-11 35-2M68 15c12-8 25-5 34 5" fill="none" stroke="#78A9C9" strokeWidth="5" strokeLinecap="round"/>
      <path d="M25 53c-2-8 3-13 9-12l8 8-1-25c0-7 10-8 11-1l2 19 1-29c0-7 11-7 11 0l1 28 2-20c1-7 11-6 11 1l-1 26 5-12c3-6 12-2 10 5l-8 26c-3 11-12 17-25 16l-20-2c-10-1-16-10-16-23z" fill="#F2C9A8" stroke="#9A705A" strokeWidth="2.5" strokeLinejoin="round"/>
      <path d="M16 78c10 8 19 10 30 8M89 82c7-1 12-4 17-9" fill="none" stroke="#78A9C9" strokeWidth="4" strokeLinecap="round"/>
      <circle cx="19" cy="40" r="4" fill="#A8D4E8"/><circle cx="99" cy="38" r="5" fill="#A8D4E8"/>
    </svg>
  );
  if (kind === "letter") return <svg viewBox="0 0 120 100" role="img" aria-label="حرف الألف"><text x="60" y="82" textAnchor="middle" fontSize="92" fontWeight="700" fill="#527D9A" fontFamily="Noto Sans Arabic, sans-serif">أ</text></svg>;
  if (kind === "number") return <svg viewBox="0 0 120 100" role="img" aria-label="الرقم اثنين"><text x="60" y="82" textAnchor="middle" fontSize="94" fontWeight="700" fill="#B4872C" fontFamily="Noto Sans Arabic, sans-serif">٢</text></svg>;
  return (
    <svg viewBox="0 0 120 100" role="img" aria-label="وجه يتكلم">
      <path d="M26 17h52a13 13 0 0 1 13 13v29a13 13 0 0 1-13 13H55L38 88V72h-12a13 13 0 0 1-13-13V30a13 13 0 0 1 13-13z" fill="#DCD5EF" stroke="#8575A8" strokeWidth="3" strokeLinejoin="round"/>
      <circle cx="42" cy="43" r="4" fill="#4E4564"/><circle cx="68" cy="43" r="4" fill="#4E4564"/>
      <path d="M43 56q12 12 25 0" fill="none" stroke="#A56D70" strokeWidth="4" strokeLinecap="round"/>
      <path d="M97 20q10 8 0 16M104 11q17 13 0 27" fill="none" stroke="#8575A8" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
}

const sections = [
  { id: "life", title: "مهارات حياتية", description: "أتعلم غسل اليدين وغسل الأسنان.", kind: "hands" as const, tone: "mint" },
  { id: "arabic", title: "لغة عربية", description: "أتعرف على الحروف والكلمات.", kind: "letter" as const, tone: "blue" },
  { id: "math", title: "رياضيات", description: "أتعرف على الأرقام والأشكال.", kind: "number" as const, tone: "yellow" },
  { id: "aac", title: "بطاقات التواصل", description: "أعبّر عن احتياجاتي ومشاعري.", kind: "talk" as const, tone: "purple" },
];

export function StudentHomePage({ student, onExit, onOpenLifeSkills, onOpenAAC, onOpenArabic, onOpenMath }: StudentHomePageProps) {
  const [completedCount, setCompletedCount] = useState(() => readActivityResults().length);
  useEffect(() => {
    const refresh = () => setCompletedCount(readActivityResults().length);
    window.addEventListener("storage", refresh);
    window.addEventListener("focus", refresh);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);
  const totalActivities = activityResultSources.length;
  const progress = totalActivities ? Math.round((completedCount / totalActivities) * 100) : 0;
  return (
    <section className="student-home">
      <header className="student-welcome">
        <div className="student-welcome__identity">
          <StudentAvatar student={student} size="medium" />
          <div className="student-welcome__details">
            <span className="section-kicker">مساحتي التجريبية</span>
            <h1>أهلاً، <span className="student-name">{student.displayName}</span></h1>
          </div>
        </div>
        <div className="student-welcome__tools">
          <div className="student-quick-progress" aria-label="تقدم الأنشطة" data-testid="student-progress">
            <ProgressBar
              value={progress}
              label="التقدم"
              caption={`${completedCount.toLocaleString("ar-EG")} من ${totalActivities.toLocaleString("ar-EG")} أنشطة مكتملة`}
              className="student-quick-bar"
            />
            <span className="sr-only" data-testid="student-progress-count">{completedCount.toLocaleString("ar-EG")} من {totalActivities.toLocaleString("ar-EG")}</span>
          </div>
          <BigButton variant="quiet" className="exit-button" onClick={onExit} leadingIcon={<Icon name="log-out" size={20} />}>خروج</BigButton>
        </div>
      </header>

      <div className="student-section-heading">
        <h2>ماذا أريد أن أستكشف؟</h2>
        <span className="demo-pill">عرض تجريبي</span>
      </div>

      <div className="student-section-grid">
        {sections.map((section) => (
          <div className={`student-section-card student-section-card--${section.tone}`} key={section.id}>
            {section.id === "life" || section.id === "aac" || section.id === "arabic" || section.id === "math" ? (
              <button type="button" className="student-section-card__action" onClick={section.id === "life" ? onOpenLifeSkills : section.id === "aac" ? onOpenAAC : section.id === "arabic" ? onOpenArabic : onOpenMath} aria-label={section.id === "life" ? "افتح قسم المهارات الحياتية" : section.id === "aac" ? "افتح بطاقات التواصل" : section.id === "arabic" ? "افتح قسم اللغة العربية" : "افتح قسم الرياضيات"}>
                <VisualCard title={section.title} description={section.description} icon={<span className="section-illustration"><SectionIllustration kind={section.kind} /></span>} type="static" />
              </button>
            ) : (
              <VisualCard title={section.title} description={section.description} icon={<span className="section-illustration"><SectionIllustration kind={section.kind} /></span>} type="static" />
            )}
          </div>
        ))}
      </div>
      <p className="student-home-note">اختر مهارات حياتية للتعلم أو بطاقات التواصل للتعبير عن احتياجاتك.</p>
    </section>
  );
}
