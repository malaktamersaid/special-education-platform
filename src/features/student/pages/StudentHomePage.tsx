import type { DemoStudent } from "../../../types/ui";
import { AudioButton } from "../../../components/ui/AudioButton";
import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import { ProgressBar } from "../../../components/ui/ProgressBar";
import { StarReward } from "../../../components/ui/StarReward";
import { StudentAvatar } from "../../../components/ui/StudentAvatar";
import { VisualCard } from "../../../components/ui/VisualCard";

interface StudentHomePageProps {
  student: DemoStudent;
  onExit: () => void;
}

const sections = [
  {
    id: "life",
    title: "مهارات حياتية",
    description: "خطوات يومية تساعدني على الاستقلال.",
    icon: <Icon name="sparkles" size={42} />,
    tone: "mint",
  },
  {
    id: "arabic",
    title: "لغة عربية",
    description: "أتعرف على الحروف والكلمات.",
    icon: <Icon name="book" size={42} />,
    tone: "blue",
  },
  {
    id: "math",
    title: "رياضيات",
    description: "أشاهد الأرقام والأشكال.",
    icon: <Icon name="calculator" size={42} />,
    tone: "yellow",
  },
  {
    id: "aac",
    title: "بطاقات التواصل",
    description: "أعبّر عن احتياجاتي ومشاعري.",
    icon: <Icon name="message" size={42} />,
    tone: "purple",
  },
];

export function StudentHomePage({ student, onExit }: StudentHomePageProps) {
  return (
    <section className="student-home">
      <header className="student-welcome">
        <div className="student-welcome__identity">
          <StudentAvatar student={student} size="medium" />
          <div>
            <span className="section-kicker">مساحتي التجريبية</span>
            <h1>أهلاً، {student.displayName}</h1>
            <p>اختر البطاقة التي تريد مشاهدتها.</p>
          </div>
        </div>
        <BigButton variant="quiet" className="exit-button" onClick={onExit} leadingIcon={<Icon name="log-out" size={20} />}>
          خروج
        </BigButton>
      </header>

      <div className="student-greeting-card">
        <div>
          <h2>أنا أتعلم كل يوم</h2>
          <p>خذ وقتك، واختر ما يناسبك. أنت تقوم بعمل رائع!</p>
          <AudioButton text="أهلاً بك. اختر البطاقة التي تريد مشاهدتها." label="استمع للترحيب" />
        </div>
        <span className="greeting-illustration" aria-hidden="true"><Icon name="sparkles" size={68} /></span>
      </div>

      <div className="student-section-heading">
        <div>
          <span className="section-kicker">الأقسام الأربعة</span>
          <h2>ماذا أريد أن أستكشف؟</h2>
        </div>
        <span className="demo-pill">عرض تجريبي</span>
      </div>

      <div className="student-section-grid">
        {sections.map((section) => (
          <div className={`student-section-card student-section-card--${section.tone}`} key={section.id}>
            <VisualCard
              title={section.title}
              description={section.description}
              icon={section.icon}
              badge="قسم تجريبي"
              type="static"
            />
          </div>
        ))}
      </div>

      <div className="student-sample-widgets">
        <div className="sample-widget">
          <span className="sample-widget__label">مثال بصري فقط — ليس تقدماً مسجلاً</span>
          <ProgressBar value={40} label="شريط تقدم تجريبي" caption="سيظهر التقدم الحقيقي بعد ربط النظام لاحقاً." />
        </div>
        <div className="sample-widget">
          <span className="sample-widget__label">مثال بصري فقط</span>
          <StarReward count={3} label="نجوم تشجيع تجريبية" />
        </div>
      </div>

      <FeedbackMessage variant="info">
        هذه شاشة عرض فقط. البطاقات لا تفتح دروساً أو أنشطة تعليمية فعلية في هذه المرحلة.
      </FeedbackMessage>
    </section>
  );
}
