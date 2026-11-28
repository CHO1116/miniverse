/**
 * 분식집 간식. 먹으면 잠시 효과가 생긴다.
 * buffs: [[종류, 배율]]  종류는 'speed'(빨리 걷고 달리기) 또는 'jump'(높이 뛰기)
 */
export const SNACKS = [
  { id: 'tteokbokki', name: '매콤 떡볶이', emoji: '🌶️', price: 15, sec: 30, buffs: [['speed', 1.35]], desc: '30초 동안 더 빨리 달려요' },
  { id: 'icecream', name: '아이스크림', emoji: '🍦', price: 12, sec: 30, buffs: [['jump', 1.4]], desc: '30초 동안 더 높이 뛰어요' },
  { id: 'hotdog', name: '핫도그', emoji: '🌭', price: 30, sec: 60, buffs: [['speed', 1.25], ['jump', 1.25]], desc: '60초 동안 빨리, 높이' },
];
