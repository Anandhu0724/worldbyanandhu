export function worldTime(timestamp: number) {
  // UTC+05:30, with no DST; independent of the visitor's device timezone.
  const date = new Date(timestamp + 330 * 60_000);
  const hour = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;
  const phase = hour < 6 || hour >= 19 ? "Night" : hour < 7 ? "Dawn" : hour < 17 ? "Day" : "Dusk";
  const darkness = hour < 6 || hour >= 19 ? 1 : hour < 7 ? 1 - (hour - 6) : hour >= 17 ? (hour - 17) / 2 : 0;
  return { clock: hour / 24, phase, darkness,
    label: `${String(date.getUTCHours()).padStart(2, "0")}:${String(date.getUTCMinutes()).padStart(2, "0")}:${String(date.getUTCSeconds()).padStart(2, "0")} IST` };
}