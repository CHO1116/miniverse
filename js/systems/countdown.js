/**
 * 미니게임 출발 전 3·2·1·출발! (화면 가운데 큰 글자 + 삐 소리)
 *   const cd = createCountdown(hud);  cd.start(() => 시작);  매 프레임 cd.update(dt)
 */
import { sfx } from '../core/audio.js';

export function createCountdown(hud) {
  let left = 0, last = '', onGo = null;
  return {
    get running() { return left > 0; },
    start(fn) { left = 3.2; last = ''; onGo = fn; },
    cancel() { left = 0; last = ''; onGo = null; hud.big(''); },
    update(dt) {
      if (left <= 0) return;
      left -= dt;
      const label = left > 2.2 ? '3' : left > 1.2 ? '2' : left > 0.2 ? '1' : '출발!';
      if (label === last) return;
      last = label;
      hud.big(label);
      if (label !== '출발!') { sfx.beep(); return; }
      sfx.go();
      left = 0;
      const fn = onGo; onGo = null;
      fn?.();
      setTimeout(() => { if (last === '출발!') hud.big(''); }, 700);
    },
  };
}
