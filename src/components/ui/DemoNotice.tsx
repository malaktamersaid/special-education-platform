import { Icon } from "./Icon";

export function DemoNotice() {
  return (
    <div className="demo-notice" role="note">
      <Icon name="shield" size={18} />
      <span>نسخة تجريبية — جميع الأسماء والأرقام المعروضة افتراضية وليست بيانات طلاب حقيقية</span>
    </div>
  );
}
