/**
 * 📒 수첩: 부탁 목록, 숨은 물건 같은 기록을 탭으로 모아 보여 준다.
 * 시스템마다 addTab()으로 탭을 하나씩 넣는다. 새 소식이 있으면 단추에 빨간 점.
 */
import { h, button } from './dom.js';
import { createSheet } from './sheet.js';

export function createNotebook({ hud }) {
  const tabs = [];
  let active = null;
  const dot = h('span.dot', { hidden: true });
  const btn = button('.chip', { 'aria-label': '수첩', onclick: () => sheet.toggle() }, '📒', h('span.label', {}, ' 수첩'), dot);
  hud.right.append(btn);

  const sheet = createSheet({ title: '수첩', onOpen() { dot.hidden = true; draw(); } });

  function draw() {
    if (!sheet.isOpen) return;
    const bar = h('div.tabs', { role: 'tablist' }, tabs.map(t =>
      button(`.tab${t === active ? '.on' : ''}`, { role: 'tab', 'aria-selected': t === active ? 'true' : 'false', onclick: () => { active = t; draw(); } }, t.title())));
    sheet.body.replaceChildren(bar, active ? active.render() : '');
  }

  return {
    /** @param {{ id: string, title: () => string, render: () => Node }} tab */
    addTab(tab) { tabs.push(tab); if (!active) active = tab; },
    /** 새 소식: 빨간 점과 통통 튀는 효과. 열려 있으면 다시 그린다. */
    ping({ dot: showDot = true, tab } = {}) {
      if (tab) active = tabs.find(t => t.id === tab) || active;
      if (showDot && !sheet.isOpen) dot.hidden = false;
      btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
      draw();
    },
    refresh: draw,
    open(tabId) { if (tabId) active = tabs.find(t => t.id === tabId) || active; sheet.open(); },
  };
}
