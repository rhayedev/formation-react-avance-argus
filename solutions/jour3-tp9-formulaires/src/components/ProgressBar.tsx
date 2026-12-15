import { memo } from "react";

interface ProgressBarProps {
  value: number;
}

export const ProgressBar = memo(function ProgressBar({ value }: ProgressBarProps) {
  const percent = Math.round(value * 100);

  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-bar__fill" style={{ width: `${percent}%` }} />
      <span className="progress-bar__label">{percent}%</span>
    </div>
  );
});
