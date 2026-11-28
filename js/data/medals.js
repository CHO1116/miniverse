/** 미니게임 메달. 순서가 곧 등급 (뒤로 갈수록 높음). */
export const MEDALS = [
  { id: 'bronze', emoji: '🥉', name: '동메달' },
  { id: 'silver', emoji: '🥈', name: '은메달' },
  { id: 'gold', emoji: '🥇', name: '금메달' },
];
export const medalRank = id => MEDALS.findIndex(m => m.id === id);
export const medalInfo = id => MEDALS.find(m => m.id === id) || null;

/** 걸린 시간(초)과 기준표 { gold, silver, bronze }로 메달을 정한다. 기준보다 느리면 null. */
export function medalFor(sec, limits) {
  for (const m of [...MEDALS].reverse()) if (sec <= limits[m.id]) return m.id;
  return null;
}
