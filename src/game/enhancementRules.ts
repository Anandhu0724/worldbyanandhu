export const LIMITS = { particles: 150, wildlife: 40, bubbles: 4, teaParticles: 30, banterRadius: 12, memorySeconds: 300 };
export const WEATHER = ['clear', 'cloudy', 'mist', 'light-rain', 'monsoon', 'storm'] as const;
export function weatherAt(seconds: number, lock = 'auto', monsoon = false) {
  if (WEATHER.some((w) => w === lock)) return lock;
  const cycle = Math.floor(seconds / 180) % 8;
  return (monsoon ? ['cloudy', 'light-rain', 'monsoon', 'storm', 'monsoon', 'mist', 'clear', 'light-rain'] : ['clear', 'cloudy', 'mist', 'light-rain', 'cloudy', 'monsoon', 'storm', 'clear'])[cycle] || 'clear';
}
export function seasonAt(now: number, override = 'auto') {
  if (override !== 'auto') return override;
  const month = new Date(now + 19800000).getUTCMonth() + 1;
  return month === 8 || month === 9 ? 'onam' : month >= 6 && month <= 7 ? 'monsoon' : 'none';
}
export function rainAmount(weather: string) { return ({ 'light-rain': 0.25, monsoon: 0.7, storm: 1 } as Record<string, number>)[weather] || 0; }
export function allowedTopic(topic: string, mode: string) { return mode === 'tech' ? topic === 'tech' : mode === 'light' ? topic !== 'politics' : true; }
export function orderVisit(flags: Record<string, any>, now: number) {
  // A visit is an order after leaving the shop; repeat orders during one visit do not count.
  if (!flags['teaVisitOpen']) flags['teaVisits'] = (flags['teaVisits'] || 0) + 1;
  flags['teaVisitOpen'] = true; flags['teaBoostUntil'] = now + 45000;
  return flags['teaVisits'] >= 3;
}
export function mergeWorldSettings(defaults: Record<string, any>, saved: Record<string, any> = {}) {
  return { ...defaults, ...saved, weather: saved['weather'] ?? (saved['rain'] ? 'light-rain' : defaults['weather'] || 'auto'), rain: false };
}
export function weatherBudget(activeParticles: number, lowGraphics: boolean) { return lowGraphics ? 0 : Math.max(0, LIMITS.particles - activeParticles - LIMITS.teaParticles); }
