/**
 * 꾸미기: 옷·모자·가방 고르기.
 * 아이템은 물건 모으기와 달리기 메달로 열린다 (조건은 data/outfits.js).
 * 새로 열린 아이템은 알림과 단추의 빨간 점으로 알려 준다.
 */
import { store } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { wavePose } from '../core/person.js';
import { CATEGORIES, OUTFITS, isUnlocked, unlockText, unlockedKeys, outfitItem } from '../data/outfits.js';
import { createSheet } from '../ui/sheet.js';
import { h, button } from '../ui/dom.js';

const hex = c => '#' + c.toString(16).padStart(6, '0');

export function createWardrobe({ player, cam, hud, isBusy }) {
  // 처음 실행이면 지금 열려 있는 것은 모두 "이미 본 것"으로 친다
  if (!store.get().seen) store.update(d => { d.seen = unlockedKeys(); });
  let known = new Set(unlockedKeys());

  const dot = h('span.dot', { hidden: true });
  const btn = button('.chip', { 'aria-label': '꾸미기', onclick: () => tryOpen() }, '👕', h('span.label', {}, ' 꾸미기'), dot);
  hud.right.append(btn);

  let tab = 'shirt';
  const note = h('p.sheet-note');
  const sheet = createSheet({
    title: '꾸미기',
    onOpen() {
      player.frozen = true;
      cam.mode = 'front';
      draw();
      store.update(d => { d.seen = unlockedKeys(); });
      drawDot();
    },
    onClose() { player.frozen = false; cam.mode = 'follow'; cam.behind(); },
  });

  function tryOpen() {
    if (sheet.isOpen) return sheet.close();
    if (isBusy()) { hud.toast('달리기 중에는 옷을 갈아입을 수 없어요'); return; }
    sheet.open();
  }

  function choose(cat, item) {
    if (!isUnlocked(item)) {
      note.textContent = `🔒 ${item.name}: ${unlockText(item)}`;
      return;
    }
    sfx.click();
    store.update(d => { d.outfit[cat] = item.id; });
    player.setOutfit(store.get().outfit);
    note.textContent = item.name;
    draw();
  }

  function swatch(cat, item) {
    const open = isUnlocked(item);
    const chosen = store.get().outfit[cat] === item.id;
    const face = item.emoji ? h('span.sw-emoji', {}, item.emoji) : h('span.sw-color', { style: { background: hex(item.color) } });
    return button(`.swatch${chosen ? '.on' : ''}${open ? '' : '.locked'}`, {
      title: open ? item.name : `${item.name} (${unlockText(item)})`,
      'aria-label': open ? item.name : `${item.name}, 잠김: ${unlockText(item)}`,
      'aria-pressed': chosen ? 'true' : 'false',
      onclick: () => choose(cat, item),
    }, face, open ? null : h('span.lock', {}, '🔒'));
  }

  function draw() {
    const tabs = h('div.tabs', { role: 'tablist' }, CATEGORIES.map(c =>
      button(`.tab${c.id === tab ? '.on' : ''}`, { role: 'tab', 'aria-selected': c.id === tab ? 'true' : 'false', onclick: () => { tab = c.id; note.textContent = ''; draw(); } }, c.name)));
    const grid = h('div.swatches', {}, OUTFITS[tab].map(item => swatch(tab, item)));
    if (!note.textContent) note.textContent = outfitItem(tab, store.get().outfit[tab]).name;
    sheet.body.replaceChildren(tabs, grid, note);
  }

  function drawDot() {
    const seen = new Set(store.get().seen || []);
    dot.hidden = unlockedKeys().every(k => seen.has(k));
  }
  drawDot();

  // 물건을 줍거나 메달을 받아 새 아이템이 열리면 알려 준다
  store.subscribe(() => {
    const now = unlockedKeys();
    const fresh = now.filter(k => !known.has(k));
    known = new Set(now);
    if (!fresh.length) return;
    for (const k of fresh) {
      const [cat, id] = k.split(':');
      const item = outfitItem(cat, id);
      hud.toast(`✨ 새 꾸미기: ${item.emoji ?? '👕'} ${item.name}`, { kind: 'new', ms: 4000 });
    }
    sfx.unlock();
    drawDot();
    if (sheet.isOpen) draw();
  });

  return {
    update(dt, t) { if (sheet.isOpen) wavePose(player.person, t); },
  };
}
