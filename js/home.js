/** 첫 화면: 장소 카드와 각 장소의 진행 상황 */
import { PLACES } from './data/places.js';
import { collectedIn, recordOf, coinCount, questState } from './core/store.js';
import { medalInfo } from './data/medals.js';
import { unlockedKeys } from './data/outfits.js';
import { h } from './ui/dom.js';

function progress(place) {
  const out = [];
  if (place.items.length) {
    const n = collectedIn(place.id).length;
    out.push(h(`span.stat${n === place.items.length ? '.done' : ''}`, {}, `🎒 ${n}/${place.items.length}`));
  }
  if (place.quests?.length) {
    const done = place.quests.filter(q => questState(q.id) === 'done').length;
    out.push(h(`span.stat${done === place.quests.length ? '.done' : ''}`, {}, `📜 ${done}/${place.quests.length}`));
  }
  if (place.race) {
    const r = recordOf(place.race.key);
    out.push(h('span.stat', {}, r ? `🏁 ${r.best.toFixed(1)}초 ${medalInfo(r.medal)?.emoji ?? ''}` : '🏁 기록 없음'));
  }
  if (place.soccer) {
    const r = recordOf(place.soccer.key);
    if (r) out.push(h('span.stat', {}, `⚽ ${r.best}골`));
  }
  return out;
}

function card(place) {
  const inner = [
    h('div.emoji', {}, place.emoji),
    h('div.name', {}, place.name),
    h('div.desc', {}, place.desc),
    place.ready ? h('div.stats', {}, progress(place)) : null,
    h('span.tag', {}, place.ready ? '들어가기' : '준비 중'),
  ];
  return place.ready ? h('a.place', { href: place.path }, inner) : h('div.place.soon', {}, inner);
}

document.getElementById('places').replaceChildren(...PLACES.map(card));
document.getElementById('foot').textContent = `🪙 동전 ${coinCount()} · 👕 꾸미기 아이템 ${unlockedKeys().length}개 열림`;
