// Everything the site shows is in Nepal time (UTC+05:45), whatever the
// server's own time zone is (Cloudflare runs in UTC).
const TZ = 'Asia/Kathmandu';

/** Today's date in Nepal as YYYY-MM-DD. */
export function nepalToday(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
}

/** "Wed, 24 Dec" */
export function formatDate(isoDate: string, opts: { year?: boolean } = {}): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(opts.year ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  });
}

export function formatDateTime(d: Date): string {
  return d.toLocaleString('en-GB', { timeZone: TZ, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
}
