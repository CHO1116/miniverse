/** 🪙 동전: 위쪽 표시와 벌기·쓰기 */
import { store, coinCount, addCoins, spendCoins } from '../core/store.js';
import { audio } from '../core/audio.js';
import { h } from '../ui/dom.js';

const coinSound = () => [1318.5, 1975.5].forEach((f, i) => audio.tone({ f0: f, at: i * 0.07, dur: 0.18, vol: 0.08, type: 'square' }));

export function createWallet({ hud }) {
  const num = h('b');
  const chip = h('div.chip.coins', { 'aria-label': '동전', title: '동전' }, '🪙 ', num);
  hud.right.prepend(chip);
  let shown = coinCount();
  num.textContent = shown;
  store.subscribe(() => {
    if (coinCount() === shown) return;
    shown = coinCount();
    num.textContent = shown;
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
  });

  return {
    get count() { return coinCount(); },
    /** 동전을 벌고 알림을 띄운다 */
    earn(n, why = '') {
      if (n <= 0) return;
      addCoins(n);
      coinSound();
      hud.toast(`🪙 +${n}${why ? ' · ' + why : ''}`, { kind: 'coin', ms: 2600 });
    },
    /** 모자라면 false */
    spend(n) { return spendCoins(n); },
  };
}
