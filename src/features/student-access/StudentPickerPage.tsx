import type { DemoStudent } from "../../types/ui";
import { StudentAvatar } from "../../components/ui/StudentAvatar";
import { Icon } from "../../components/ui/Icon";

interface StudentPickerPageProps {
  students: DemoStudent[];
  selectedStudentId: string;
  onSelect: (studentId: string) => void;
  onBack: () => void;
}

export function StudentPickerPage({ students, selectedStudentId, onSelect, onBack }: StudentPickerPageProps) {
  return (
    <section className="flow-page">
      <button type="button" className="text-back-button" onClick={onBack}>
        <Icon name="arrow-left" size={19} /> العودة
      </button>
      <div className="page-heading">
        <span className="section-kicker">اختيار الملف</span>
        <h1>من سيتعلّم اليوم؟</h1>
        <p>اختر بطاقة الطالب للانتقال إلى خطوات المتابعة.</p>
      </div>
      <div className="student-picker-grid">
        {students.map((student) => (
          <button
            key={student.id}
            type="button"
            className={`student-choice ${selectedStudentId === student.id ? "is-selected" : ""}`}
            aria-label={`فتح بطاقة ${student.displayName}`}
            onClick={() => onSelect(student.id)}
          >
            <span className="student-choice__avatar"><StudentAvatar student={student} /></span>
            <strong>{student.displayName}</strong>
            <span>{student.gradeLabel}</span>
            <span className="student-choice__state">اضغط لفتح البطاقة</span>
          </button>
        ))}
      </div>
      <div className="quiet-note">
        <Icon name="shield" size={20} />
        <span>الملفات المعروضة توضيحية ضمن النسخة التجريبية للعرض.</span>
      </div>
    </section>
  );
}
