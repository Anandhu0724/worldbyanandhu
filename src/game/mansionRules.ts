import { restingMansion } from './data/portfolio';

export type MansionAction = keyof typeof restingMansion.activities;
export const mansionSpots: Record<MansionAction, [number, number]> = {
  rest: [4, 11], sleep: [2, 4], eat: [15, 5], toilet: [14, 10], shower: [18, 10],
};
export function mansionPrivateRoom(x: number, y: number): 'toilet' | 'shower' | null {
  if (y < 9 || y > 12) return null;
  if (x >= 13 && x <= 15) return 'toilet';
  if (x >= 17 && x <= 19) return 'shower';
  return null;
}
export function mansionStage(action: MansionAction, progress: number) {
  const stages = restingMansion.activities[action].stages;
  return stages[Math.min(stages.length - 1, Math.max(0, Math.floor(progress * stages.length)))] ?? stages[0];
}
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
    rest: [2 + index % 4 * 2, 11], eat: [14 + index % 3, 5], sleep: [[2,5,7,9][index % 4] ?? 2, 4], toilet: [14, 10], shower: [18, 10],
  };
  return { action, target: places[action] };
}