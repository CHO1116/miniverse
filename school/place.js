/**
 * 학교 장소 정보 (순수 데이터, three.js 없음).
 * 좌표는 바닥 평면 기준 [x, y, z]. y는 높이.
 */
export default {
  id: 'school',
  name: '학교',
  emoji: '🏫',
  path: 'school/',
  desc: '운동장과 시계탑이 있는 학교. 숨은 물건을 찾고 운동장을 한 바퀴 달려 보세요.',
  ready: true,

  sky: 0x9fd4f5,
  bounds: { x0: -43, x1: 43, z0: -37, z1: 33 },
  spawn: { x: 0, z: 14, ry: Math.PI },
  /** 돌아다니는 학생들이 다니는 영역 */
  crowd: { count: 10, x0: -32, x1: 32, z0: -14, z1: 26 },

  /** 숨겨진 물건 */
  items: [
    { id: 'key', name: '잃어버린 열쇠', emoji: '🔑', model: 'key', pos: [20, 0.9, -36.2], hint: '학교 건물 뒤편 어딘가' },
    { id: 'pencil', name: '몽당연필', emoji: '✏️', model: 'pencil', pos: [36, 0.6, 0.8], hint: '미끄럼틀을 타고 내려오면…' },
    { id: 'nametag', name: '이름표', emoji: '📛', model: 'badge', pos: [-12, 2.6, -17], hint: '국기 게양대 옆, 점프해야 닿아요' },
    { id: 'lunchbox', name: '도시락', emoji: '🍱', model: 'lunchbox', pos: [20, 0.85, 26.5], hint: '운동장 뒤 벤치에 누가 두고 갔어요' },
    { id: 'sticker', name: '별 스티커', emoji: '⭐', model: 'star', pos: [-38, 0.9, -35], hint: '벚나무 뒤쪽 구석' },
  ],

  /** 미니게임: 깃발 기둥을 차례로 지나 출발점으로 돌아오기 */
  race: {
    key: 'school-race',
    name: '운동장 한 바퀴',
    start: [-8, 10],
    checkpoints: [[-20, 20], [-33, 14], [-33, -4], [-20, -11], [20, -11], [33, -4], [33, 14], [20, 20]],
    medals: { gold: 24, silver: 30, bronze: 42 },   // 초
    limit: 120,
  },
};
