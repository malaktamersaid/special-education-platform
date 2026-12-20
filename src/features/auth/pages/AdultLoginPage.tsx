import { BigButton } from "../../../components/ui/BigButton";
import { FeedbackMessage } from "../../../components/ui/FeedbackMessage";
import { Icon } from "../../../components/ui/Icon";
import type { AdultRole } from "../../../types/ui";

interface AdultLoginPageProps {
  role: AdultRole;
  onRoleChange: (role: AdultRole) => void;
  onContinue: () => void;
}

const roles: { id: AdultRole; title: string; description: string; icon: "school" | "book" | "user" }[] = [
  { id: "admin", title: "مدير المدرسة", description: "إدارة المدرسة", icon: "school" },
  { id: "teacher", title: "المعلم", description: "متابعة الفصل", icon: "book" },
  { id: "parent", title: "ولي الأمر", description: "متابعة الابن", icon: "user" },
];

export function AdultLoginPage({ role, onRoleChange, onContinue }: AdultLoginPageProps) {
  return (
    <div className="login-layout">
      <section className="login-intro">
        <span className="brand-mark brand-mark--large"><Icon name="school" size={34} /></span>
        <p className="eyebrow">منصة التربية الخاصة</p>
        <h1>مساحة هادئة<br />للتعلّم والنمو</h1>
        <p className="login-intro__copy">
          واجهة عربية بسيطة تجمع المدرسة والأسرة حول رحلة تعلّم الطفل، خطوة بخطوة.
        </p>
        <div className="login-intro__note">
          <Icon name="heart" size={22} />
          <span>كل طفل يتعلّم بطريقته، وكل خطوة تستحق التشجيع.</span>
        </div>
      </section>

      <section className="login-card" aria-labelledby="adult-login-title">
        <div className="login-card__topline">
          <span className="section-kicker">بوابة البالغين</span>
          <span className="demo-pill">تجريبي</span>
        </div>
        <h2 id="adult-login-title">مرحباً بك</h2>
        <p className="muted-copy">اختر نوع حسابك لمعاينة الواجهة المناسبة.</p>

        <div className="role-options" role="group" aria-label="اختيار نوع الحساب">
          {roles.map((item) => (
            <button
              type="button"
              key={item.id}
              className={`role-option ${role === item.id ? "is-selected" : ""}`}
              aria-pressed={role === item.id}
              onClick={() => onRoleChange(item.id)}
            >
              <span className="role-option__icon"><Icon name={item.icon} size={26} /></span>
              <span className="role-option__text">
                <strong>{item.title}</strong>
                <small>{item.description}</small>
              </span>
              <span className="role-option__check" aria-hidden="true"><Icon name="check-circle" size={19} /></span>
            </button>
          ))}
        </div>

        <BigButton className="login-submit" onClick={onContinue} leadingIcon={<span className="google-mark" aria-hidden="true">G</span>}>
          متابعة تجريبية باستخدام Google
        </BigButton>
        <FeedbackMessage variant="info" title="محاكاة فقط">
          لا يتم تسجيل الدخول أو الاتصال بأي حساب Google في هذه النسخة.
        </FeedbackMessage>
        <p className="login-card__footnote">بالاستمرار، ستنتقل إلى شاشة تجريبية ببيانات افتراضية.</p>
      </section>
    </div>
  );
}
