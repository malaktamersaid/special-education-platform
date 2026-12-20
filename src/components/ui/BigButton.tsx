import type { ButtonHTMLAttributes, ReactNode } from "react";

type BigButtonVariant = "primary" | "secondary" | "quiet";

interface BigButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: BigButtonVariant;
  leadingIcon?: ReactNode;
}

export function BigButton({
  children,
  variant = "primary",
  leadingIcon,
  className = "",
  type = "button",
  ...props
}: BigButtonProps) {
  return (
    <button
      type={type}
      className={`big-button big-button--${variant} ${className}`.trim()}
      {...props}
    >
      {leadingIcon ? <span className="big-button__icon">{leadingIcon}</span> : null}
      <span>{children}</span>
    </button>
  );
}
