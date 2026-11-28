/**
 * 아래에서 올라오는 창 (꾸미기, 물건 목록).
 * 한 번에 하나만 열린다.
 */
import { h, button } from './dom.js';

let openSheet = null;

/** 지금 열린 창이 있는가 */
export const anySheetOpen = () => !!openSheet;

export function createSheet({ title, onOpen, onClose }) {
  const body = h('div.sheet-body');
  const heading = h('h2', {}, title);
  const close = button('.sheet-close', { 'aria-label': '닫기', onclick: () => sheet.close() }, '✕');
  const el = h('section.sheet', { role: 'dialog', 'aria-label': title, hidden: true }, h('header', {}, heading, close), body);
  document.body.append(el);

  const sheet = {
    el, body,
    get isOpen() { return !el.hidden; },
    setTitle(t) { heading.textContent = t; },
    open() {
      if (openSheet && openSheet !== sheet) openSheet.close();
      openSheet = sheet;
      el.hidden = false;
      requestAnimationFrame(() => el.classList.add('show'));
      onOpen?.();
    },
    close() {
      if (el.hidden) return;
      el.classList.remove('show');
      el.hidden = true;
      if (openSheet === sheet) openSheet = null;
      onClose?.();
    },
    toggle() { sheet.isOpen ? sheet.close() : sheet.open(); },
  };
  return sheet;
}

addEventListener('keydown', e => { if (e.code === 'Escape') openSheet?.close(); });
