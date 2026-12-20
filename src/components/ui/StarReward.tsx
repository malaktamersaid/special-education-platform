import { Icon } from "./Icon";

interface StarRewardProps {
  count?: number;
  label?: string;
  className?: string;
}

export function StarReward({ count = 3, label = "نجوم تشجيع تجريبية", className = "" }: StarRewardProps) {
  const safeCount = Math.max(0, Math.min(5, count));

  return (
    <div className={`star-reward ${className}`} aria-label={`${safeCount} نجوم من 5، ${label}`}>
      <div className="star-reward__stars" aria-hidden="true">
        {Array.from({ length: 5 }, (_, index) => (
          <Icon key={index} name="star" size={23} className={index < safeCount ? "star-filled" : "star-empty"} />
        ))}
      </div>
      <span>{label}</span>
    </div>
  );
}
