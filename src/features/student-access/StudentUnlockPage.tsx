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
const keypadDigits = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "مسح", "٠", "⌫"];
const digitMap: Record<string, string> = { "٠": "0", "١": "1", "٢": "2", "٣": "3", "٤": "4", "٥": "5", "٦": "6", "٧": "7", "٨": "8", "٩": "9" };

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
    setMessage("هذا نموذج تجريبي. استخدم الرمز ١٢٣٤ للمتابعة.");
  }

  function pressDigit(value: string) {
    setMessage("");
    if (value === "مسح") { setPin(""); return; }
    if (value === "⌫") { setPin((current) => current.slice(0, -1)); return; }
    if (pin.length < 4 && digitMap[value]) setPin((current) => current + digitMap[value]);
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
          <button type="button" aria-pressed={mode === "pin"} className={mode === "pin" ? "is-active" : ""} onClick={() => { setMode("pin"); setMessage(""); }}>
            <Icon name="lock" size={20} /> رمز PIN
          </button>
          <button type="button" aria-pressed={mode === "picture"} className={mode === "picture" ? "is-active" : ""} onClick={() => { setMode("picture"); setMessage(""); }}>
            <Icon name="image" size={20} /> اختيار صورة
          </button>
        </div>
        {mode === "pin" ? (
          <div className="unlock-panel">
            <p className="pin-label">أدخل أربعة أرقام</p>
            <div className="pin-display" role="status" aria-label={`عدد الأرقام المدخلة ${pin.length} من ٤`}>
              {Array.from({ length: 4 }, (_, index) => <span key={index} className={index < pin.length ? "is-filled" : ""}>{index < pin.length ? "●" : "○"}</span>)}
            </div>
            <div className="pin-keypad" role="group" aria-label="لوحة الأرقام">
              {keypadDigits.map((digit) => (
                <button
                  key={digit}
                  type="button"
                  className={digit === "مسح" || digit === "⌫" ? "pin-key pin-key--utility" : "pin-key"}
                  onClick={() => pressDigit(digit)}
                  aria-label={digit === "مسح" ? "مسح الرمز كاملاً" : digit === "⌫" ? "حذف آخر رقم" : digit}
                >{digit}</button>
              ))}
            </div>
            <p className="pin-hint">الرمز المستخدم في النموذج: <strong>١٢٣٤</strong></p>
            <BigButton className="unlock-submit" onClick={submitPin} disabled={pin.length !== 4}>متابعة</BigButton>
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
      <FeedbackMessage variant="gentle">PIN أو اختيار الصورة هنا لتسهيل التنقل في العرض فقط، وليس وسيلة حماية أمنية مستقلة.</FeedbackMessage>
    </section>
  );
}
