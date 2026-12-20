import type { ReactNode } from "react";
import { Icon } from "./Icon";

type FeedbackVariant = "success" | "info" | "gentle";

interface FeedbackMessageProps {
  children: ReactNode;
  variant?: FeedbackVariant;
  title?: string;
  className?: string;
}

export function FeedbackMessage({
  children,
  variant = "info",
  title,
  className = "",
}: FeedbackMessageProps) {
  const iconName = variant === "success" ? "check-circle" : variant === "gentle" ? "sparkles" : "shield";

  return (
    <div className={`feedback-message feedback-message--${variant} ${className}`} role="status">
      <span className="feedback-message__icon"><Icon name={iconName} size={23} /></span>
      <span className="feedback-message__content">
        {title ? <strong>{title}</strong> : null}
        <span>{children}</span>
      </span>
    </div>
  );
}
