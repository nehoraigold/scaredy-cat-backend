const SECONDS_PER_MINUTE = 60;
const SECONDS_PER_HOUR = 3600;
const CLOCK_TIME = /^(\d+):([0-5]\d):([0-5]\d)$/;

/** Formats seconds as `h:mm:ss`. */
export function formatClockTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
  const minutes = Math.floor((totalSeconds % SECONDS_PER_HOUR) / SECONDS_PER_MINUTE);
  const seconds = totalSeconds % SECONDS_PER_MINUTE;
  return `${String(hours)}:${twoDigits(minutes)}:${twoDigits(seconds)}`;
}

/** Reads `h:mm:ss` as seconds. Returns undefined for any other text. */
export function parseClockTime(text: string): number | undefined {
  const match = CLOCK_TIME.exec(text);
  if (match === null) return undefined;
  const [hours, minutes, seconds] = match.slice(1).map(Number);
  return (hours ?? 0) * SECONDS_PER_HOUR + (minutes ?? 0) * SECONDS_PER_MINUTE + (seconds ?? 0);
}

function twoDigits(value: number): string {
  return String(value).padStart(2, '0');
}
