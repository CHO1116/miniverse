/**
 * 사람과 이야기하는 상자.
 *   dialog.show({ name: '서연', lines: ['안녕!', '부탁이 있어.'], choices: [{ label: '좋아', action() {} }] })
 * 여러 줄은 한 장씩 넘기고, 마지막 장에서 고르기 단추를 보여 준다.
 * F·Space·Enter로 다음 장 / 첫 번째 단추.
 */
import { h, button } from './dom.js';
import { sfx } from '../core/audio.js';

export function createDialog({ player }) {
  const nameEl = h('div.dlg-name');
  const textEl = h('p.dlg-text');
  const choicesEl = h('div.dlg-choices');
  const el = h('section.dialog', { role: 'dialog', 'aria-live': 'polite', hidden: true }, nameEl, textEl, choicesEl);
  document.body.append(el);

  let cur = null, page = 0, openedAt = 0;

  function draw() {
    nameEl.textContent = cur.name;
    textEl.textContent = cur.lines[page];
    const last = page >= cur.lines.length - 1;
    const choices = last ? cur.choices : [{ label: '다음 ▶', next: true }];
    choicesEl.replaceChildren(...choices.map((c, i) =>
      button(`.dlg-btn${i === 0 ? '.primary' : ''}`, { onclick: () => pick(c) }, c.label)));
  }

  function pick(c) {
    sfx.click();
    if (c.next) { page++; draw(); return; }
    close();
    c.action?.();
  }

  function close() {
    if (!cur) return;
    cur = null;
    el.hidden = true;
    player.frozen = false;
  }

  addEventListener('keydown', e => {
    if (!cur || e.repeat || performance.now() - openedAt < 250) return;
    if (e.code === 'KeyF' || e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      choicesEl.querySelector('button')?.click();
    } else if (e.code === 'Escape') close();
  });

  return {
    get isOpen() { return !!cur; },
    show({ name, lines, choices }) {
      cur = { name, lines: [].concat(lines), choices: choices?.length ? choices : [{ label: '닫기' }] };
      page = 0;
      openedAt = performance.now();
      player.frozen = true;
      el.hidden = false;
      draw();
    },
    close,
  };
}
