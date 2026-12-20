import type { DemoStudent } from "../../types/ui";
import { BigButton } from "../../components/ui/BigButton";
import { StudentAvatar } from "../../components/ui/StudentAvatar";
import { Icon } from "../../components/ui/Icon";

interface StudentPickerPageProps {
  students: DemoStudent[];
  selectedStudentId: string;
  onSelect: (studentId: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function StudentPickerPage({
  students,
  selectedStudentId,
  onSelect,
  onContinue,
  onBack,
}: StudentPickerPageProps) {
  return (
    <section className="flow-page">
      <button type="button" className="text-back-button" onClick={onBack}>
        <Icon name="arrow-left" size={19} /> العودة
      </button>
      <div className="page-heading">
        <span className="section-kicker">اختيار الملف</span>
        <h1>من سيتعلّم اليوم؟</h1>
        <p>اختر بطاقة الطالب للمتابعة إلى شاشة الدخول المبسطة.</p>
      </div>

      <div className="student-picker-grid">
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            className={`student-choice ${selectedStudentId === student.id ? "is-selected" : ""}`}
            aria-pressed={selectedStudentId === student.id}
            onClick={() => onSelect(student.id)}
          >
            <span className="student-choice__avatar"><StudentAvatar student={student} /></span>
            <strong>{student.displayName}</strong>
            <span>{student.gradeLabel}</span>
            <span className="student-choice__state">
              {selectedStudentId === student.id ? "تم اختيار البطاقة" : "اضغط للاختيار"}
            </span>
          </button>
        ))}
      </div>

      <div className="flow-actions">
        <BigButton onClick={onContinue} disabled={!selectedStudentId} leadingIcon={<Icon name="chevron-left" />}>
          متابعة
        </BigButton>
      </div>
      <div className="quiet-note">
        <Icon name="shield" size={20} />
        <span>هذه بطاقات توضيحية بأسماء افتراضية وليست ملفات طلاب فعلية.</span>
      </div>
    </section>
  );
}
