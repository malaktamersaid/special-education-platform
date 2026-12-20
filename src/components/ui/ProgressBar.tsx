interface ProgressBarProps {
  value: number;
  label: string;
  caption?: string;
  className?: string;
}

export function ProgressBar({ value, label, caption, className = "" }: ProgressBarProps) {
  const normalizedValue = Math.max(0, Math.min(100, value));
  const localizedValue = String(normalizedValue).replace(/[0-9]/g, (digit) => "٠١٢٣٤٥٦٧٨٩"[Number(digit)]);

  return (
    <div className={`progress-block ${className}`}>
      <div className="progress-block__heading">
        <span>{label}</span>
        <strong>{localizedValue}٪</strong>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={normalizedValue}
      >
        <span className="progress-track__fill" style={{ width: `${normalizedValue}%` }} />
      </div>
      {caption ? <p className="progress-block__caption">{caption}</p> : null}
    </div>
  );
}
