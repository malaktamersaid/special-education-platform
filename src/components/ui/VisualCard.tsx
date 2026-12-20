import type { ReactNode } from "react";

interface VisualCardProps {
  title: string;
  description?: string;
  icon: ReactNode;
  badge?: string;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: "button" | "static";
}

export function VisualCard({
  title,
  description,
  icon,
  badge,
  selected = false,
  onClick,
  disabled = false,
  className = "",
  type = "button",
}: VisualCardProps) {
  const content = (
    <>
      {badge ? <span className="visual-card__badge">{badge}</span> : null}
      <span className="visual-card__icon" aria-hidden="true">{icon}</span>
      <span className="visual-card__title">{title}</span>
      {description ? <span className="visual-card__description">{description}</span> : null}
      {selected ? <span className="visual-card__selected">تم الاختيار</span> : null}
    </>
  );

  if (type === "static") {
    return <div className={`visual-card visual-card--static ${className}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      className={`visual-card ${selected ? "is-selected" : ""} ${className}`.trim()}
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
    >
      {content}
    </button>
  );
}
