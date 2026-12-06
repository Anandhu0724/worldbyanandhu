import { restingMansion } from './data/portfolio';

export type MansionAction = keyof typeof restingMansion.activities;
export function residentBlocksPlayer(resident: {kind: string; hidden?: boolean; mansionGuest?: number}) {
  return resident.kind === 'npc' && !resident.hidden && resident.mansionGuest === undefined;
}
export function mansionAction(value: string): value is MansionAction {
  return Object.hasOwn(restingMansion.activities, value);
}
export function completeMansionStay(sceneId: string, action: MansionAction, start: number, now: number, previous: Record<string, number> = {}) {
  if (sceneId !== 'in-mansion' || now - start < restingMansion.activities[action].seconds * 1000) return null;
  return { ...previous, [action]: (previous[action] || 0) + 1 };
}

export function mansionGuestActivity(seconds: number, index: number) {
  const actions: MansionAction[] = ['rest', 'eat', 'sleep', 'toilet', 'shower'];
  const action = actions[((Math.floor(seconds / 24) + index) % actions.length + actions.length) % actions.length] ?? 'rest';
  const places: Record<MansionAction, [number, number]> = {
    rest: [4 + index % 3, 11], eat: [14 + index % 3, 5], sleep: [3 + index % 3 * 2, 5], toilet: [16, 11], shower: [17, 11],
  };
  return { action, target: places[action] };
}