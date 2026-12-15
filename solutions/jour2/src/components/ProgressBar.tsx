/**
 * Barre de progression des énigmes.
 *
 * TP5, palier 2, étape 5. Cours jour 2, §2.6.
 */
import { memo } from "react";

interface ProgressBarProps {
  value: number;
}

// DEBRIEF TP5 : le gain est ici très faible, ce composant ne coûte presque rien à rendre.
// Dans un vrai projet, on demanderait la mesure qui justifie ce `memo`.
export const ProgressBar = memo(function ProgressBar({ value }: ProgressBarProps) {
  const percent = Math.round(value * 100);

  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-bar__fill" style={{ width: `${percent}%` }} />
      <span className="progress-bar__label">{percent}%</span>
    </div>
  );
});
