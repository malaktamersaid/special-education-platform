import { useState } from "react";
import { BigButton } from "../../components/ui/BigButton";
import { FeedbackMessage } from "../../components/ui/FeedbackMessage";
import { Icon } from "../../components/ui/Icon";
import { VisualCard } from "../../components/ui/VisualCard";
import type { AdultRole } from "../../types/ui";

interface AdultDashboardPageProps {
  role: AdultRole;
  onRoleChange: (role: AdultRole) => void;
  onExit: () => void;
}

const roleLabels: Record<AdultRole, string> = {
  admin: "مدير المدرسة",
  teacher: "المعلم",
  parent: "ولي الأمر",
};

const navigation: Record<AdultRole, { label: string; icon: "home" | "users" | "school" | "book" | "user" }[]> = {
  admin: [
    { label: "نظرة عامة", icon: "home" },
    { label: "الطلاب", icon: "users" },
    { label: "المدرسون", icon: "school" },
    { label: "الفصول", icon: "book" },
  ],
  teacher: [
    { label: "نظرة عامة", icon: "home" },
    { label: "طلابي", icon: "users" },
    { label: "فصلي", icon: "school" },
    { label: "الأنشطة المسندة", icon: "book" },
  ],
  parent: [
    { label: "نظرة عامة", icon: "home" },
    { label: "ملف الابن", icon: "user" },
    { label: "التدريب المنزلي", icon: "book" },
  ],
};

export function AdultDashboardPage({ role, onRoleChange, onExit }: AdultDashboardPageProps) {
  const [activeItem, setActiveItem] = useState("نظرة عامة");
  const [notice, setNotice] = useState("");

  const roleStats = role === "parent"
    ? [
        { label: "أنشطة منزلية", value: "٣", hint: "أمثلة افتراضية" },
        { label: "بانتظار المراجعة", value: "١", hint: "قيمة توضيحية" },
      ]
    : [
        { label: "طلاب تجريبيون", value: "٨", hint: "رقم افتراضي" },
        { label: "فصول نموذجية", value: "٣", hint: "رقم افتراضي" },
        { label: "أقسام المنصة", value: "٤", hint: "تصنيف الواجهة" },
      ];

  return (
    <section className="adult-dashboard">
      <header className="dashboard-header">
        <div>
          <span className="section-kicker">الهيكل العام للوحة</span>
          <h1>لوحة {roleLabels[role]}</h1>
          <p>تخطيط أولي للواجهة، دون بيانات أو تقارير حقيقية.</p>
        </div>
        <BigButton variant="quiet" onClick={onExit} leadingIcon={<Icon name="log-out" size={20} />}>عودة للدخول</BigButton>
      </header>

      <div className="role-switch" role="group" aria-label="معاينة لوحات الأدوار">
        {(["admin", "teacher", "parent"] as AdultRole[]).map((item) => (
          <button
            type="button"
            key={item}
            className={role === item ? "is-active" : ""}
            aria-pressed={role === item}
            onClick={() => { onRoleChange(item); setActiveItem("نظرة عامة"); setNotice(""); }}
          >
            {roleLabels[item]}
          </button>
        ))}
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-sidebar" aria-label="قائمة اللوحة التجريبية">
          <div className="dashboard-sidebar__brand">
            <span className="brand-mark"><Icon name="school" size={23} /></span>
            <strong>مساحة المدرسة</strong>
          </div>
          <nav className="dashboard-nav">
            {navigation[role].map((item) => (
              <button
                type="button"
                key={item.label}
                className={activeItem === item.label ? "is-active" : ""}
                aria-current={activeItem === item.label ? "page" : undefined}
                onClick={() => { setActiveItem(item.label); setNotice(item.label === "نظرة عامة" ? "" : "هذه الوجهة مجرد هيكل تجريبي، وسيتم تصميم تفاصيلها في مرحلة لاحقة."); }}
              >
                <Icon name={item.icon} size={21} />
                <span>{item.label}</span>
                <Icon name="chevron-left" size={17} />
              </button>
            ))}
          </nav>
          <div className="dashboard-sidebar__foot">
            <Icon name="shield" size={18} />
            <span>وضع المعاينة التجريبية</span>
          </div>
        </aside>

        <div className="dashboard-content">
          <div className="dashboard-content__heading">
            <div>
              <span className="section-kicker">مرحباً بك</span>
              <h2>{activeItem}</h2>
            </div>
            <span className="demo-pill">بيانات افتراضية</span>
          </div>

          <div className="dashboard-stats">
            {roleStats.map((stat) => (
              <div className="dashboard-stat" key={stat.label}>
                <span>{stat.label}</span>
                <strong>{stat.value}</strong>
                <small>{stat.hint}</small>
              </div>
            ))}
          </div>

          <div className="dashboard-placeholder">
            <span className="dashboard-placeholder__icon"><Icon name="sparkles" size={38} /></span>
            <h3>مساحة {activeItem}</h3>
            <p>ستظهر هنا عناصر الواجهة المناسبة لدور {roleLabels[role]} بعد اعتماد تصميم هذه المرحلة.</p>
            <div className="dashboard-placeholder__tiles">
              <VisualCard type="static" title="بطاقة معلومات" description="عنصر واجهة تجريبي" icon={<Icon name="image" size={27} />} />
              <VisualCard type="static" title="بطاقة متابعة" description="عنصر واجهة تجريبي" icon={<Icon name="users" size={27} />} />
            </div>
          </div>

          {notice ? <FeedbackMessage variant="info">{notice}</FeedbackMessage> : null}
          <FeedbackMessage variant="gentle">
            لا توجد هنا إدارة فعلية أو تقارير تفصيلية أو بيانات مرتبطة بطلاب حقيقيين.
          </FeedbackMessage>
        </div>
      </div>
    </section>
  );
}
