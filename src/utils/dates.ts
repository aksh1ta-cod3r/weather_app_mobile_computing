const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "2026-12-03" → "Thursday". Also accepts a full local time. */
export function formatWeekday(localTime: string): string {
  const [year, month, day] = localTime.slice(0, 10).split('-').map(Number);
  return DAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()];
}

/**
 * "2026-12-03T02:00" → "Thursday, 3 December".
 * The text is already in the city's local time, so we read the date straight
 * from it. Using UTC throughout stops the phone's own time zone shifting the day.
 */
export function formatLongDate(localTime: string): string {
  const [, month, day] = localTime.slice(0, 10).split('-').map(Number);
  return `${formatWeekday(localTime)}, ${day} ${MONTHS[month - 1]}`;
}
