import { useState } from "react";
import type { DemoStudent } from "../../types/ui";
import { BigButton } from "../../components/ui/BigButton";
import { FeedbackMessage } from "../../components/ui/FeedbackMessage";
import { Icon } from "../../components/ui/Icon";
import { StudentAvatar } from "../../components/ui/StudentAvatar";
import { VisualCard } from "../../components/ui/VisualCard";

interface StudentUnlockPageProps {
  student: DemoStudent;
  onUnlock: () => void;
  onBack: () => void;
}

type UnlockMode = "pin" | "picture";

export function StudentUnlockPage({ student, onUnlock, onBack }: StudentUnlockPageProps) {
  const [mode, setMode] = useState<UnlockMode>("pin");
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState("");

  function submitPin() {
    if (pin === "1234") {
      setMessage("");
      onUnlock();
      return;
    }
    setMessage("هذا نموذج تجريبي. استخدم الرمز الموضح أسفل الخانة للمتابعة.");
  }

  return (
    <section className="unlock-page">
      <button type="button" className="text-back-button" onClick={onBack}>
        <Icon name="arrow-left" size={19} /> تغيير الطالب
      </button>
      <div className="unlock-profile">
        <StudentAvatar student={student} size="medium" />
        <div>
          <span className="section-kicker">ملف تجريبي</span>
          <h1>{student.displayName}</h1>
          <p>{student.gradeLabel}</p>
        </div>
      </div>

      <div className="unlock-card">
        <div className="page-heading page-heading--compact">
          <h2>كيف تريد فتح البطاقة؟</h2>
          <p>اختر طريقة بسيطة للمتابعة في هذا النموذج.</p>
        </div>

        <div className="unlock-tabs" role="group" aria-label="طريقة الدخول التجريبية">
          <button
            type="button"
            aria-pressed={mode === "pin"}
            className={mode === "pin" ? "is-active" : ""}
            onClick={() => { setMode("pin"); setMessage(""); }}
          >
            <Icon name="lock" size={20} /> رمز PIN
          </button>
          <button
            type="button"
            aria-pressed={mode === "picture"}
            className={mode === "picture" ? "is-active" : ""}
            onClick={() => { setMode("picture"); setMessage(""); }}
          >
            <Icon name="image" size={20} /> اختيار صورة
          </button>
        </div>

        {mode === "pin" ? (
          <div className="unlock-panel">
            <label className="pin-label" htmlFor="demo-pin">أدخل أربعة أرقام</label>
            <input
              id="demo-pin"
              className="pin-input"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              pattern="[0-9]*"
              maxLength={4}
              value={pin}
              onChange={(event) => { setPin(event.target.value.replace(/\D/g, "").slice(0, 4)); setMessage(""); }}
              aria-describedby="demo-pin-hint"
              placeholder="••••"
            />
            <p id="demo-pin-hint" className="pin-hint">الرمز المستخدم في النموذج: <strong>١٢٣٤</strong></p>
            <BigButton className="unlock-submit" onClick={submitPin} disabled={pin.length !== 4}>
              متابعة
            </BigButton>
            {message ? <FeedbackMessage variant="gentle">{message}</FeedbackMessage> : null}
          </div>
        ) : (
          <div className="unlock-panel">
            <p className="pin-label">اختر الصورة المتفق عليها في هذا المثال</p>
            <div className="picture-choice-grid">
              <VisualCard title="الشمس" description="اختيار صورة تجريبية" icon={<span className="picture-symbol picture-symbol--sun">☀</span>} onClick={onUnlock} />
              <VisualCard title="النجمة" description="اختيار صورة تجريبية" icon={<span className="picture-symbol picture-symbol--star">★</span>} onClick={onUnlock} />
            </div>
            <FeedbackMessage variant="info">اختيار أي صورة يفتح النموذج فقط؛ لا توجد مصادقة فعلية.</FeedbackMessage>
          </div>
        )}
      </div>
      <FeedbackMessage variant="gentle">
        PIN أو اختيار الصورة هنا لتسهيل التنقل في العرض فقط، وليس وسيلة حماية أمنية مستقلة.
      </FeedbackMessage>
    </section>
  );
}
