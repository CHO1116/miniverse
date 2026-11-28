/**
 * "가까이 가서 F" 상호작용.
 * 다른 시스템이 add()로 대상(사람, 가게 등)을 등록하면, 가장 가까운 대상의 단추를 화면에 띄운다.
 * 컴퓨터는 F 키, 휴대폰은 단추를 누른다.
 */
import { button } from '../ui/dom.js';

export function createInteract({ player, input, canUse }) {
  const targets = [];
  const btn = button('.interact', { hidden: true, onclick: () => current?.action() });
  document.body.append(btn);
  let current = null;
  let shownLabel = '';

  addEventListener('keydown', e => {
    if (e.code !== 'KeyF' || e.repeat || !current || !canUse()) return;
    current.action();
  });

  return {
    /**
     * @param {{ pos: {x:number,z:number}, r?: number, label: string | (() => string), action: () => void, when?: () => boolean }} t
     *   pos는 움직이는 물체의 position을 그대로 넘겨도 된다.
     */
    add(t) { targets.push({ r: 2.4, ...t }); },

    update() {
      let best = null, bestD = Infinity;
      if (canUse()) {
        const p = player.position;
        for (const t of targets) {
          if (t.when && !t.when()) continue;
          const d = Math.hypot(p.x - t.pos.x, p.z - t.pos.z);
          if (d < t.r && d < bestD) { best = t; bestD = d; }
        }
      }
      current = best;
      btn.hidden = !best;
      if (best) {
        const label = (typeof best.label === 'function' ? best.label() : best.label) + (input.touchMode ? '' : '  (F)');
        if (label !== shownLabel) { btn.textContent = label; shownLabel = label; }
      }
    },
  };
}
