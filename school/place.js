/**
 * 학교와 교문 밖 동네 정보 (순수 데이터, three.js 없음).
 * 좌표는 바닥 평면 기준 [x, y, z]. y는 높이. 교문은 z=35, 그보다 크면 동네.
 */
import { PEOPLE, QUESTS, SHOPS } from './people.js';

export default {
  id: 'school',
  name: '학교',
  emoji: '🏫',
  path: 'school/',
  desc: '운동장과 시계탑이 있는 학교, 교문 밖에는 가게와 놀이터가 있는 동네. 부탁을 들어주고 동전을 모아 보세요.',
  ready: true,

  sky: 0x9fd4f5,
  /** 걸어 다닐 수 있는 영역: 학교 + 교문 + 동네 */
  bounds: [
    { x0: -43, x1: 43, z0: -37, z1: 33 },
    { x0: -4.2, x1: 4.2, z0: 33, z1: 38 },
    { x0: -46, x1: 46, z0: 36.2, z1: 96.3 },
  ],
  /** 위치 이름: 이 영역 안이면 그 이름, 아니면 name */
  zones: [{ name: '동네', x0: -80, x1: 80, z0: 35, z1: 140 }],
  spawn: { x: 0, z: 14, ry: Math.PI },

  /** 돌아다니는 사람들 */
  crowds: [
    { count: 10, x0: -32, x1: 32, z0: -14, z1: 26 },                       // 운동장 학생들
    { count: 4, x0: -40, x1: 40, z0: 57, z1: 61 },                         // 동네 인도
    { count: 4, x0: -15, x1: 15, z0: 79, z1: 95, scale: [0.72, 0.82] },     // 놀이터 아이들
  ],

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
    coins: { gold: 15, silver: 10, bronze: 6, none: 3 },
    limit: 120,
  },

  /** 미니게임: 30초 동안 골키퍼를 피해 골 넣기 (민준에게 말 걸어 시작) */
  soccer: {
    key: 'school-soccer',
    name: '골키퍼를 이겨라',
    host: 'minjun',
    time: 30,
    start: [13, 5],                                  // 플레이어 출발 위치
    spot: [19, 5],                                   // 공 놓는 곳
    goal: { x0: 30.15, x1: 31.4, z0: 1.9, z1: 8.1 },  // 공이 이 안에 들어가면 골
    keeper: { x: 29.4, z0: 2.6, z1: 7.4, speed: 2.3 },
    coinsPerGoal: 3,
  },

  people: PEOPLE,
  quests: QUESTS,
  shops: SHOPS,
};
