/**
 * 숨겨진 물건 찾기.
 *  - 가까이 가면 반짝임이 커지고 작은 소리가 난다.
 *  - 닿으면 주워지고, 저장소에 기록된다 (다시 와도 사라진 채로).
 *  - 위쪽 🎒 단추로 찾은 물건과 아직 못 찾은 물건의 힌트를 본다.
 */
import * as THREE from 'three';
import { ITEM_MODELS } from '../models/items.js';
import { glowMat } from '../core/shapes.js';
import { collect, collectedIn, hasCollected } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { createSheet } from '../ui/sheet.js';
import { h, button, josa } from '../ui/dom.js';

const PICK_R = 1.1;        // 가로 거리
const PICK_UP = 1.0;       // 물건 높이 - (발 높이 + 1) 가 이보다 작아야 함 → 높은 물건은 점프
const GLOW_R = 9;
const NOTICE_R = 6;

export function createCollectibles({ S, scene, place, player, hud }) {
  const total = place.items.length;
  if (!total) return { update() {} };

  const live = [];
  for (const def of place.items) {
    if (hasCollected(place.id, def.id)) continue;
    const g = new THREE.Group();
    const [x, y, z] = def.pos;
    g.position.set(x, y, z);
    const model = new THREE.Group();
    (ITEM_MODELS[def.model] || ITEM_MODELS.star)(S, model);
    model.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    g.add(model);
    const halo = S.ball(0.6, glowMat(0xfff1a8, 0.2), 0, 0, 0, g, 16, 12);
    halo.castShadow = halo.receiveShadow = false;
    scene.add(g);
    live.push({ def, g, model, halo, base: y, phase: Math.random() * 6, noticed: false, pick: -1 });
  }

  /* ---------- 위쪽 🎒 단추와 목록 창 ---------- */
  const count = h('span');
  const bagBtn = button('.chip', { onclick: () => list.toggle(), 'aria-label': '찾은 물건' }, '🎒 ', count);
  hud.right.append(bagBtn);
  const list = createSheet({ title: `${place.name}에서 찾은 물건`, onOpen: drawList });

  function drawCount() { count.textContent = `${collectedIn(place.id).length}/${total}`; }
  function drawList() {
    const rows = place.items.map(def => {
      const got = hasCollected(place.id, def.id);
      return h(`li.item-row${got ? '.got' : ''}`, {},
        h('span.item-emoji', {}, got ? def.emoji : '❓'),
        h('span.item-text', {}, h('b', {}, got ? def.name : '아직 못 찾은 물건'), h('small', {}, got ? '찾았어요!' : `힌트: ${def.hint}`)));
    });
    list.body.replaceChildren(h('ul.item-list', {}, rows));
  }
  drawCount();

  function pickUp(it) {
    it.pick = 0;
    collect(place.id, it.def.id);
    const n = collectedIn(place.id).length;
    drawCount();
    bagBtn.classList.remove('bump'); void bagBtn.offsetWidth; bagBtn.classList.add('bump');
    if (n === total) {
      sfx.complete();
      hud.toast(`🎉 ${place.name}의 물건을 모두 찾았어요!`, { kind: 'gold', ms: 4500 });
    } else {
      sfx.pickup();
      hud.toast(`${it.def.emoji} ${josa(it.def.name, '을', '를')} 찾았어요! (${n}/${total})`);
    }
  }

  return {
    update(dt, t) {
      const pp = player.position;
      for (let i = live.length - 1; i >= 0; i--) {
        const it = live[i];
        // 주운 물건: 위로 떠오르며 작아지고 사라진다
        if (it.pick >= 0) {
          it.pick += dt * 2.2;
          const k = Math.min(1, it.pick);
          it.g.position.y = it.base + k * 1.6;
          it.g.scale.setScalar(Math.max(0.001, 1 - k * k));
          it.model.rotation.y += dt * 14;
          if (k >= 1) { scene.remove(it.g); live.splice(i, 1); }
          continue;
        }
        it.model.rotation.y += dt * 1.6;
        it.g.position.y = it.base + Math.sin(t * 2.2 + it.phase) * 0.1;

        const dx = pp.x - it.g.position.x, dz = pp.z - it.g.position.z;
        const d = Math.hypot(dx, dz);
        const near = Math.max(0, 1 - d / GLOW_R);
        it.halo.material.opacity = 0.12 + near * 0.45 + Math.sin(t * 5 + it.phase) * 0.06 * (0.3 + near);
        it.halo.scale.setScalar(0.85 + near * 0.5 + Math.sin(t * 3 + it.phase) * 0.06);
        if (d < NOTICE_R && !it.noticed) { it.noticed = true; sfx.sparkle(); }
        else if (d > NOTICE_R * 1.6) it.noticed = false;

        if (d < PICK_R && it.g.position.y - (pp.y + 1) < PICK_UP) pickUp(it);
      }
    },
  };
}
