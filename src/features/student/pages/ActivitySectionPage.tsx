import { BigButton } from "../../../components/ui/BigButton";
import { Icon } from "../../../components/ui/Icon";

type Section = "arabic" | "math" | "life-skills";

const activities = {
  arabic: [
    { id: "alif", title: "حرف الألف", symbol: "أ", description: "أتعرف على حرف الألف", href: "/activities/arabic/alf", image: "assets/arabic/alf/lion.webp", alt: "صورة الأسد" },
    { id: "baa", title: "حرف الباء", symbol: "ب", description: "أتعرف على حرف الباء", href: "/activities/arabic/ba", image: "assets/arabic/ba/duck.webp", alt: "صورة البطة" },
    { id: "meem", title: "حرف الميم", symbol: "م", description: "أتعرف على حرف الميم", href: "/activities/arabic/meem", image: "assets/arabic/meem/banana.webp", alt: "صورة الموزة" },
    { id: "seen", title: "حرف السين", symbol: "س", description: "أتعرف على حرف السين", href: "/activities/arabic/seen", image: "assets/arabic/ba/fish.webp", alt: "صورة السمكة" },
  ],
  "life-skills": [
    { id: "handwashing", title: "غسل اليدين", symbol: "🫧", description: "أتعلم خطوات غسل اليدين", href: "/activities/handwashing", image: "assets/handwashing/complete-clean-hands.webp", alt: "يدان نظيفتان" },
    { id: "teeth", title: "غسل الأسنان", symbol: "🪥", description: "أتعلم خطوات غسل الأسنان", href: "/activities/teeth", image: "assets/teeth/step-1-toothpaste.webp", alt: "معجون الأسنان وفرشاة الأسنان" },
    { id: "school-bag", title: "ترتيب الحقيبة المدرسية", symbol: "🎒", description: "أرتب أغراضي وأستعد للمدرسة", href: "/activities/school-bag", image: "assets/school-bag/step-1-book.webp", alt: "كتاب للحقيبة المدرسية" },
  ],
  math: [
    { id: "one", title: "رقم ١", symbol: "١", description: "أتعرف على الرقم واحد", href: "/activities/math/one", image: "assets/math/one/one-apple.webp", alt: "تفاحة واحدة" },
    { id: "two", title: "رقم ٢", symbol: "٢", description: "أتعرف على الرقم اثنين", href: "/activities/math/two", image: "assets/math/two/two-apples.webp", alt: "تفاحتان" },
    { id: "three", title: "رقم ٣", symbol: "٣", description: "أتعرف على الرقم ثلاثة", href: "/activities/math/three", image: "assets/math/one/three-apples.webp", alt: "ثلاث تفاحات" },
  ],
} as const;

export function ActivitySectionPage({ section, onBack }: { section: Section; onBack: () => void }) {
  const isMath = section === "math";
  const isLifeSkills = section === "life-skills";
  const items = activities[section];
  return (
    <section className={`activity-section-page activity-section-page--${section}`} data-section={section}>
      <div className="activity-section-toolbar">
        <BigButton variant="quiet" className="activity-section-back" onClick={onBack} leadingIcon={<Icon name="arrow-left" size={20} />}>العودة للرئيسية</BigButton>
      </div>
      <header className="activity-section-heading">
        <span className="section-kicker">مساحتي التعليمية</span>
        <h1>{isMath ? "الرياضيات" : isLifeSkills ? "مهارات حياتية" : "اللغة العربية"}</h1>
        <p>{isMath ? "اختر الرقم الذي تريد أن تتعلمه." : isLifeSkills ? "اختر المهارة التي تريد أن تتعلمها." : "اختر الحرف الذي تريد أن تتعلمه."}</p>
      </header>
      <div className="activity-section-grid">
        {items.map((item) => (
          <button key={item.id} type="button" className="activity-picker-card" data-activity-id={item.id} onClick={() => { window.location.hash = item.href; }}>
            <span className="activity-picker-card__visual">
              {item.image ? <img src={import.meta.env.BASE_URL + item.image} alt={item.alt} onError={(event) => { event.currentTarget.hidden = true; }} /> : <span className="activity-picker-card__emoji" aria-label={item.alt}>{item.symbol}</span>}
            </span>
            <strong>{item.title}</strong>
            <span className="activity-picker-card__description">{item.description}</span>
            <span className="activity-picker-card__open">ابدأ النشاط <Icon name="arrow-left" size={18} /></span>
          </button>
        ))}
      </div>
    </section>
  );
}
