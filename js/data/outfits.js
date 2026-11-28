/**
 * 꾸미기 아이템 목록과 여는 조건.
 * unlock이 없으면 처음부터 쓸 수 있다.
 *   { type: 'collect', place, count }  장소에서 물건을 count개 이상 모으기
 *   { type: 'medal', key, medal }      미니게임에서 그 메달 이상 받기
 *   { type: 'shop', shop, price }      가게에서 동전으로 사기
 */
import { collectedIn, recordOf, owns } from '../core/store.js';
import { medalRank, medalInfo } from './medals.js';
import { placeById } from './places.js';

export const CATEGORIES = [
  { id: 'shirt', name: '옷' },
  { id: 'hat', name: '모자' },
  { id: 'bag', name: '가방' },
];

export const OUTFITS = {
  shirt: [
    { id: 'red', name: '빨간 옷', color: 0xe4573d },
    { id: 'blue', name: '파란 옷', color: 0x3b82c4 },
    { id: 'green', name: '초록 옷', color: 0x41a85f },
    { id: 'yellow', name: '노란 옷', color: 0xf2c14e, unlock: { type: 'collect', place: 'school', count: 2 } },
    { id: 'purple', name: '보라 옷', color: 0x9b59b6, unlock: { type: 'collect', place: 'school', count: 4 } },
    { id: 'black', name: '검은 옷', color: 0x2d3436, unlock: { type: 'medal', key: 'school-race', medal: 'silver' } },
    { id: 'sky', name: '하늘색 옷', color: 0x7ec8e3, unlock: { type: 'shop', shop: 'stationery', price: 30 } },
    { id: 'orange', name: '주황 옷', color: 0xf39c12, unlock: { type: 'shop', shop: 'stationery', price: 30 } },
  ],
  hat: [
    { id: 'none', name: '안 쓰기', emoji: '🙂' },
    { id: 'cap', name: '야구 모자', emoji: '🧢', color: 0x2c5aa0 },
    { id: 'ribbon', name: '리본 머리띠', emoji: '🎀', color: 0xf06292, unlock: { type: 'collect', place: 'school', count: 1 } },
    { id: 'beanie', name: '털모자', emoji: '🧶', color: 0x1abc9c, unlock: { type: 'medal', key: 'school-race', medal: 'bronze' } },
    { id: 'gradcap', name: '학사모', emoji: '🎓', color: 0x23324a, unlock: { type: 'collect', place: 'school', count: 5 } },
    { id: 'crown', name: '왕관', emoji: '👑', color: 0xf1c40f, unlock: { type: 'medal', key: 'school-race', medal: 'gold' } },
    { id: 'strawhat', name: '밀짚모자', emoji: '👒', color: 0xe8c36a, unlock: { type: 'shop', shop: 'stationery', price: 60 } },
    { id: 'catears', name: '고양이 귀', emoji: '🐱', color: 0x4a3b33, unlock: { type: 'shop', shop: 'stationery', price: 70 } },
    { id: 'headphones', name: '헤드폰', emoji: '🎧', color: 0xe4573d, unlock: { type: 'shop', shop: 'stationery', price: 90 } },
  ],
  bag: [
    { id: 'none', name: '안 메기', emoji: '🙂' },
    { id: 'yellow', name: '노란 가방', color: 0xf2c14e },
    { id: 'blue', name: '파란 가방', color: 0x3498db },
    { id: 'pink', name: '분홍 가방', color: 0xf06292, unlock: { type: 'collect', place: 'school', count: 3 } },
    { id: 'green', name: '초록 가방', color: 0x27ae60, unlock: { type: 'shop', shop: 'stationery', price: 25 } },
    { id: 'purple', name: '보라 가방', color: 0x8e44ad, unlock: { type: 'shop', shop: 'stationery', price: 25 } },
  ],
};

const SHOP_NAMES = { stationery: '문구점' };

// 각 아이템이 자기 분류를 알게 한다 (가게에서 키를 만들 때 필요)
for (const [cat, list] of Object.entries(OUTFITS)) for (const o of list) o.cat = cat;

/** 가게에서 파는 꾸미기 아이템 */
export const shopOutfits = shop => Object.values(OUTFITS).flat().filter(o => o.unlock?.type === 'shop' && o.unlock.shop === shop);

export const outfitItem = (cat, id) => OUTFITS[cat].find(o => o.id === id) || OUTFITS[cat][0];
export const itemKey = (cat, id) => `${cat}:${id}`;

export function isUnlocked(item) {
  const u = item.unlock;
  if (!u) return true;
  if (u.type === 'collect') return collectedIn(u.place).length >= u.count;
  if (u.type === 'medal') {
    const r = recordOf(u.key);
    return !!r && medalRank(r.medal) >= medalRank(u.medal);
  }
  if (u.type === 'shop') return owns(itemKey(item.cat, item.id));
  return false;
}

export function unlockText(item) {
  const u = item.unlock;
  if (!u) return '';
  if (u.type === 'collect') return `${placeById(u.place)?.name ?? ''}에서 물건 ${u.count}개 모으기`;
  if (u.type === 'medal') return `달리기 ${medalInfo(u.medal).emoji} ${medalInfo(u.medal).name} 이상 받기`;
  if (u.type === 'shop') return `${SHOP_NAMES[u.shop] ?? '가게'}에서 🪙 ${u.price}에 사기`;
  return '';
}

/** 지금 열려 있는 모든 아이템 키 */
export function unlockedKeys() {
  const out = [];
  for (const c of CATEGORIES) for (const o of OUTFITS[c.id]) if (isUnlocked(o)) out.push(itemKey(c.id, o.id));
  return out;
}
