const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["hour", 3_600_000],
  ["minute", 60_000],
  ["second", 1_000],
];

/** « il y a 2 minutes », « 2 minutes ago » : la langue fournit les mots ET la grammaire. */
export function formatRelativeTime(timestamp: number, now: number, lng: string): string {
  const elapsed = timestamp - now; // négatif : dans le passé
  const format = new Intl.RelativeTimeFormat(lng, { numeric: "auto" });
  for (const [unit, ms] of UNITS) {
    if (Math.abs(elapsed) >= ms) return format.format(Math.round(elapsed / ms), unit);
  }
  return format.format(0, "second");
}
