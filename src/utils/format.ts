export function formatTemperature(celsius: number): string {
  return `${Math.round(celsius)}°`;
}

/** "40%", or null when the chance is unknown or zero and isn't worth showing. */
export function formatRainChance(percent: number | null): string | null {
  return percent ? `${Math.round(percent)}%` : null;
}
