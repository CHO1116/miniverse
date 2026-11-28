/**
 * 진행 상황 저장소 (브라우저 localStorage).
 * 모든 장소가 이 한 곳을 읽고 쓴다. 나중에 온라인 모드에서 서버 저장을 붙일 때도
 * 이 파일만 바꾸면 되도록, 다른 코드는 localStorage를 직접 만지지 않는다.
 */
const KEY = 'miniverse:save';
const VERSION = 1;

const defaults = () => ({
  v: VERSION,
  collected: {},          // { school: ['key', 'pencil'] }
  records: {},            // { 'school-race': { best: 23.4, medal: 'gold' } }
  outfit: { shirt: 'red', hat: 'none', bag: 'yellow' },
  coins: 0,
  quests: {},             // { hairpin: 'active' | 'ready' | 'done' }
  owned: [],              // 가게에서 산 꾸미기 아이템 키 ['hat:strawhat']
  seen: null,             // 꾸미기 창에서 이미 본 아이템 (새 아이템 표시용)
  settings: { muted: false },
});

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY));
    if (raw && raw.v === VERSION) {
      const d = defaults();
      return { ...d, ...raw, outfit: { ...d.outfit, ...raw.outfit }, settings: { ...d.settings, ...raw.settings } };
    }
  } catch { /* 저장된 값이 깨졌으면 처음부터 */ }
  return defaults();
}

let data = load();
const listeners = new Set();
let timer = 0;

function flush() {
  clearTimeout(timer); timer = 0;
  try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* 사생활 보호 모드 등 */ }
}
addEventListener('pagehide', () => { if (timer) flush(); });

export const store = {
  get: () => data,
  /** fn 안에서 data를 고치면 저장하고 구독자에게 알린다. */
  update(fn) {
    fn(data);
    clearTimeout(timer); timer = setTimeout(flush, 200);
    for (const l of listeners) l(data);
  },
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  reset() { data = defaults(); flush(); for (const l of listeners) l(data); },
};

/* ---------- 자주 쓰는 읽기/쓰기 ---------- */
export const collectedIn = place => data.collected[place] || [];
export const hasCollected = (place, id) => collectedIn(place).includes(id);
export function collect(place, id) {
  if (hasCollected(place, id)) return false;
  store.update(d => { (d.collected[place] ||= []).push(id); });
  return true;
}
export const recordOf = key => data.records[key] || null;

/* ---------- 동전 ---------- */
export const coinCount = () => data.coins;
export function addCoins(n) { store.update(d => { d.coins = Math.max(0, d.coins + n); }); }
/** 돈이 모자라면 false */
export function spendCoins(n) {
  if (data.coins < n) return false;
  addCoins(-n);
  return true;
}

/* ---------- 부탁 (퀘스트) ---------- */
export const questState = id => data.quests[id] || 'new';
export function setQuest(id, state) { store.update(d => { d.quests[id] = state; }); }

/* ---------- 산 물건 ---------- */
export const owns = key => data.owned.includes(key);
export function addOwned(key) { if (!owns(key)) store.update(d => { d.owned.push(key); }); }
