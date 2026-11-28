/**
 * 숨겨진 물건 찾기.
 * 주운 물건은 저장소에 기록되어 다시 와도 사라진 채로 있다.
 * 📒 수첩의 "숨은 물건" 탭에서 찾은 것과 아직 못 찾은 것의 힌트를 본다.
 */
import { Pickup } from './pickup.js';
import { collect, collectedIn, hasCollected } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { h, josa } from '../ui/dom.js';

export function createCollectibles({ S, scene, place, player, hud, notebook }) {
  const total = place.items.length;
  if (!total) return { update() {} };

  const live = place.items
    .filter(def => !hasCollected(place.id, def.id))
    .map(def => new Pickup({ S, scene, model: def.model, pos: def.pos, onPick: () => picked(def) }));

  notebook.addTab({
    id: 'items',
    title: () => `숨은 물건 ${collectedIn(place.id).length}/${total}`,
    render: () => h('ul.item-list', {}, place.items.map(def => {
      const got = hasCollected(place.id, def.id);
      return h(`li.item-row${got ? '.got' : ''}`, {},
        h('span.item-emoji', {}, got ? def.emoji : '❓'),
        h('span.item-text', {}, h('b', {}, got ? def.name : '아직 못 찾은 물건'), h('small', {}, got ? '찾았어요!' : `힌트: ${def.hint}`)));
    })),
  });

  function picked(def) {
    collect(place.id, def.id);
    const n = collectedIn(place.id).length;
    notebook.ping({ dot: false });
    if (n === total) {
      sfx.complete();
      hud.toast(`🎉 ${place.name}의 숨은 물건을 모두 찾았어요!`, { kind: 'gold', ms: 4500 });
    } else {
      sfx.pickup();
      hud.toast(`${def.emoji} ${josa(def.name, '을', '를')} 찾았어요! (${n}/${total})`);
    }
  }

  return {
    update(dt, t) {
      for (const p of live) p.update(dt, t, player.position);
    },
  };
}
