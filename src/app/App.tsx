import { useEffect, useState } from "react";
import { AdultDashboardPage } from "../features/adult-dashboard/AdultDashboardPage";
import { AdultLoginPage } from "../features/auth/pages/AdultLoginPage";
import { StudentHomePage } from "../features/student/pages/StudentHomePage";
import { HandwashingActivityPage } from "../features/student/pages/HandwashingActivityPage";
import { TeethBrushingActivityPage } from "../features/student/pages/TeethBrushingActivityPage";
import { SchoolBagActivityPage } from "../features/student/pages/SchoolBagActivityPage";
import { AACCardsPage } from "../features/student/pages/AACCardsPage";
import { ArabicAlifActivityPage } from "../features/student/pages/ArabicAlifActivityPage";
import { ArabicBaActivityPage } from "../features/student/pages/ArabicBaActivityPage";
import { ArabicMeemActivityPage } from "../features/student/pages/ArabicMeemActivityPage";
import { ArabicSeenActivityPage } from "../features/student/pages/ArabicSeenActivityPage";
import { MathOneActivityPage } from "../features/student/pages/MathOneActivityPage";
import { MathTwoActivityPage } from "../features/student/pages/MathTwoActivityPage";
import { MathThreeActivityPage } from "../features/student/pages/MathThreeActivityPage";
import { ActivitySectionPage } from "../features/student/pages/ActivitySectionPage";
import "../features/student/pages/ActivitySectionPage.css";
import { StudentPickerPage } from "../features/student-access/StudentPickerPage";
import { StudentUnlockPage } from "../features/student-access/StudentUnlockPage";
import { DemoNotice } from "../components/ui/DemoNotice";
import { Icon } from "../components/ui/Icon";
import type { AdultRole, DemoScreen, DemoStudent } from "../types/ui";

const demoStudents: DemoStudent[] = [
  { id: "demo-student-1", displayName: "طالب تجريبي ١", gradeLabel: "الصف الأول الابتدائي — بيانات افتراضية", avatarTone: "mint" },
  { id: "demo-student-2", displayName: "طالب تجريبي ٢", gradeLabel: "الصف الأول الابتدائي — بيانات افتراضية", avatarTone: "blue" },
];

const previewScreens: { id: DemoScreen; label: string }[] = [
  { id: "adult-login", label: "دخول البالغين" },
  { id: "student-picker", label: "اختيار الطالب" },
  { id: "student-unlock", label: "PIN / صورة" },
  { id: "student-home", label: "واجهة الطالب" },
  { id: "adult-dashboard", label: "لوحة البالغين" },
];

function App() {
function resolveScreen(hash: string): string {
  const routes: Record<string, string> = {
    "#/home": "student-home",
    "#/activities/handwashing": "handwashing",
    "#/activities/teeth": "teeth",
    "#/activities/school-bag": "school-bag",
    "#/sections/life-skills": "life-skills-section",
    "#/aac": "aac",
    "#/activities/arabic/alf": "arabic-alf",
    "#/activities/arabic/ba": "arabic-ba",
    "#/activities/arabic/meem": "arabic-meem",
    "#/activities/arabic/seen": "arabic-seen",
    "#/activities/math/one": "math-one",
    "#/activities/math/two": "math-two",
    "#/activities/math/three": "math-three",
    "#/sections/arabic": "arabic-section",
    "#/sections/math": "math-section",
  };
  return routes[hash] ?? "adult-login";
}

function App() {
  const [screen, setScreen] = useState<string>(() => resolveScreen(window.location.hash));
  useEffect(() => {
    const syncRoute = () => setScreen(resolveScreen(window.location.hash));
    window.addEventListener("hashchange", syncRoute);
    return () => window.removeEventListener("hashchange", syncRoute);
  }, []);
  function openLifeSkills() { window.location.hash = "/sections/life-skills"; }
  function openAAC() { window.location.hash = "/aac"; }
  function openArabicSection() { window.location.hash = "/sections/arabic"; }
  function openMathSection() { window.location.hash = "/sections/math"; }
  function returnHome() { window.location.hash = "/home"; setScreen("student-home"); }
  const [adultRole, setAdultRole] = useState<AdultRole>("teacher");
  const [selectedStudentId, setSelectedStudentId] = useState(demoStudents[0].id);
  const selectedStudent = demoStudents.find((student) => student.id === selectedStudentId) ?? demoStudents[0];

  function continueFromAdultLogin() {
    setScreen(adultRole === "admin" ? "adult-dashboard" : "student-picker");
  }

  function selectStudent(studentId: string) {
    setSelectedStudentId(studentId);
    setScreen("student-unlock");
  }

  return (
    <div className="app-shell" dir="rtl">
      <DemoNotice />
      <header className="site-header">
        <div className="site-brand">
          <span className="brand-mark"><Icon name="school" size={24} /></span>
          <span className="site-brand__text"><strong>منصة سِناد التعليمية</strong><small>واجهة عربية مبسطة</small></span>
        </div>
        <span className="site-header__tag">رحلة تعلّم تفاعلية</span>
      </header>
      <nav className="preview-navigation" aria-label="التنقل بين شاشات المعاينة">
        <span className="preview-navigation__label">معاينة الشاشات</span>
        <div className="preview-navigation__links">
          {previewScreens.map((item, index) => (
            <button type="button" key={item.id} className={screen === item.id ? "is-active" : ""} aria-pressed={screen === item.id} onClick={() => setScreen(item.id)}>
              <span>{["١", "٢", "٣", "٤", "٥"][index]}</span>{item.label}
            </button>
          ))}
        </div>
      </nav>
      <main className="app-main">
        {screen === "adult-login" ? <AdultLoginPage role={adultRole} onRoleChange={setAdultRole} onContinue={continueFromAdultLogin} /> : null}
        {screen === "student-picker" ? <StudentPickerPage students={demoStudents} selectedStudentId={selectedStudentId} onSelect={selectStudent} onBack={() => setScreen("adult-login")} /> : null}
        {screen === "student-unlock" ? <StudentUnlockPage student={selectedStudent} onUnlock={() => setScreen("student-home")} onBack={() => setScreen("student-picker")} /> : null}
        {screen === "student-home" ? <StudentHomePage student={selectedStudent} onExit={() => setScreen("adult-login")} onOpenLifeSkills={openLifeSkills} onOpenAAC={openAAC} onOpenArabic={openArabicSection} onOpenMath={openMathSection} /> : null}
        {screen === "handwashing" ? <HandwashingActivityPage onHome={returnHome} /> : null}
        {screen === "teeth" ? <TeethBrushingActivityPage onHome={returnHome} /> : null}
        {screen === "school-bag" ? <SchoolBagActivityPage onHome={returnHome} /> : null}
        {screen === "aac" ? <AACCardsPage onHome={returnHome} /> : null}
        {screen === "arabic-alf" ? <ArabicAlifActivityPage onHome={returnHome} /> : null}
        {screen === "arabic-ba" ? <ArabicBaActivityPage onHome={returnHome} /> : null}
        {screen === "arabic-meem" ? <ArabicMeemActivityPage onHome={returnHome} /> : null}
        {screen === "arabic-seen" ? <ArabicSeenActivityPage onHome={returnHome} /> : null}
        {screen === "math-one" ? <MathOneActivityPage onHome={returnHome} /> : null}
        {screen === "math-two" ? <MathTwoActivityPage onHome={returnHome} /> : null}
        {screen === "math-three" ? <MathThreeActivityPage onHome={returnHome} /> : null}
        {screen === "arabic-section" ? <ActivitySectionPage section="arabic" onBack={returnHome} /> : null}
        {screen === "math-section" ? <ActivitySectionPage section="math" onBack={returnHome} /> : null}
        {screen === "life-skills-section" ? <ActivitySectionPage section="life-skills" onBack={returnHome} /> : null}
        {screen === "adult-dashboard" ? <AdultDashboardPage role={adultRole} onRoleChange={setAdultRole} onExit={() => setScreen("adult-login")} onViewActivities={() => setScreen("student-home")} /> : null}
      </main>
      <footer className="site-footer"><span>منصة سِناد التعليمية</span><span>نسخة تجريبية للعرض — تُحفظ النتائج على هذا الجهاز</span></footer>
    </div>
  );
}

export default App;
