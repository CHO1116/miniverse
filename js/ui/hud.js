/**
 * 화면 위에 겹쳐 보이는 정보: 위치 이름, 소리 단추, 알림, 큰 글자, 도움말.
 * 위쪽 줄은 left / center / right 세 칸이고, 다른 시스템이 단추를 끼워 넣는다.
 */
import { h, button } from './dom.js';
import { audio } from '../core/audio.js';

const ICON = { off: '🔇', muted: '🔇', on: '🔊' };
const LABEL = { off: '소리 켜기', muted: '소리 꺼짐', on: '소리 켜짐' };

export function createHud({ title, homeHref = '../', hint, touchHint }) {
  const left = h('div.hud-left');
  const center = h('div.hud-center');
  const right = h('div.hud-right');
  const top = h('div.hud-top', {}, left, center, right);
  const sub = h('div.hud-sub');            // 위쪽 줄 바로 아래 가운데 (달리기 표시 등)
  const toasts = h('div.toasts', { 'aria-live': 'polite' });
  const big = h('div.big');
  const hintEl = h('div.hint', {}, hint);
  document.body.append(top, sub, toasts, big, hintEl);

  left.append(h('a.chip.icon', { href: homeHref, title: '처음 화면', 'aria-label': '처음 화면' }, '🏠'));
  const sound = button('.chip', { onclick: () => audio.toggle() });
  const drawSound = () => {
    sound.replaceChildren(ICON[audio.state], h('span.label', {}, LABEL[audio.state]));
    sound.setAttribute('aria-label', LABEL[audio.state]);
  };
  audio.onChange(drawSound);
  drawSound();
  left.append(sound);
  const titleEl = h('div.chip.place', {}, title);
  center.append(titleEl);

  let hintTimer = setTimeout(() => hintEl.classList.add('gone'), 9000);

  return {
    left, center, right, sub,

    /** 위쪽 알림. 같은 시간에 여러 개면 쌓인다. */
    toast(content, { ms = 3200, kind = '' } = {}) {
      const t = h(`div.toast${kind ? '.' + kind : ''}`, {}, content);
      toasts.append(t);
      requestAnimationFrame(() => t.classList.add('show'));
      setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 400); }, ms);
      return t;
    },

    /** 화면 가운데 큰 글자 (카운트다운 등). 빈 값이면 숨김. */
    big(text) {
      big.textContent = text || '';
      big.classList.toggle('show', !!text);
      if (text) { big.classList.remove('pop'); void big.offsetWidth; big.classList.add('pop'); }
    },

    hint(text, ms = 6000) {
      hintEl.textContent = text;
      hintEl.classList.remove('gone');
      clearTimeout(hintTimer);
      hintTimer = setTimeout(() => hintEl.classList.add('gone'), ms);
    },

    /** 위치 이름 바꾸기 (학교 → 동네 등) */
    setTitle(text) { if (titleEl.textContent !== text) titleEl.textContent = text; },

    hideHint() { clearTimeout(hintTimer); hintEl.classList.add('gone'); },

    useTouchHint() { if (touchHint) hintEl.textContent = touchHint; },
  };
}
