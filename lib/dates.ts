const DAY = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

// "2026-04-01" -> "1 April 2026". Read and written in UTC, so the day is the same on every server.
// Anything that is not a real date comes back as it was.
export function formatDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const isoDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (
    isoDate &&
    (d.getUTCFullYear() !== Number(isoDate[1]) ||
      d.getUTCMonth() + 1 !== Number(isoDate[2]) ||
      d.getUTCDate() !== Number(isoDate[3]))
  ) {
    return iso;
  }
  return DAY.format(d);
}
