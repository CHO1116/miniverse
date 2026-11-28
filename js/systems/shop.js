/**
 * 가게: 동전으로 꾸미기 아이템(문구점)이나 간식(분식집)을 산다.
 *  - 꾸미기 아이템은 사면 바로 입고, 👕 꾸미기에서 언제든 바꿀 수 있다.
 *  - 간식은 사자마자 먹어서 잠시 빨라지거나 높이 뛴다. 남은 시간은 위쪽에 보인다.
 */
import { store, owns, addOwned } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { shopOutfits, itemKey, CATEGORIES } from '../data/outfits.js';
import { SNACKS } from '../data/snacks.js';
import { createSheet } from '../ui/sheet.js';
import { h, button, josa } from '../ui/dom.js';

const hex = c => '#' + c.toString(16).padStart(6, '0');
const catName = id => CATEGORIES.find(c => c.id === id)?.name ?? '';

export function createShop({ shops, wallet, player, hud }) {
  let cur = null;
  const sheet = createSheet({ title: '가게' });
  store.subscribe(() => { if (sheet.isOpen) draw(); });

  // 간식 효과 남은 시간
  const buffChip = h('div.chip.buff', { hidden: true });
  hud.left.append(buffChip);
  let buffEmoji = '', shownSec = -1;

  function row(face, name, desc, btn) {
    return h('li.good', {}, h('span.good-face', {}, face), h('span.item-text', {}, h('b', {}, name), h('small', {}, desc)), btn);
  }

  function priceBtn(price, onBuy) {
    const short = wallet.count < price;
    return button('.buy', { disabled: short, title: short ? '동전이 모자라요' : '', onclick: onBuy }, `🪙 ${price}`);
  }

  function buyOutfit(o) {
    if (!wallet.spend(o.unlock.price)) return;
    sfx.unlock();
    addOwned(itemKey(o.cat, o.id));
    store.update(d => { d.outfit[o.cat] = o.id; });
    player.setOutfit(store.get().outfit);
    hud.toast(`${o.emoji ?? '👕'} ${josa(o.name, '을', '를')} 샀어요! 바로 입었어요`);
  }

  function buySnack(s) {
    if (!wallet.spend(s.price)) return;
    sfx.pickup();
    for (const [kind, mul] of s.buffs) player.applyBuff(kind, mul, s.sec);
    buffEmoji = s.emoji;
    shownSec = -1;
    hud.toast(`${s.emoji} 냠냠! ${s.desc}`);
  }

  function draw() {
    const shop = shops[cur];
    const list = shop.sells === 'outfits'
      ? shopOutfits(cur).map(o => {
        const face = o.emoji ? o.emoji : h('span.sw-color', { style: { background: hex(o.color) } });
        const have = owns(itemKey(o.cat, o.id));
        return row(face, o.name, catName(o.cat), have ? button('.buy', { disabled: true }, '갖고 있음') : priceBtn(o.unlock.price, () => buyOutfit(o)));
      })
      : SNACKS.map(s => row(s.emoji, s.name, s.desc, priceBtn(s.price, () => buySnack(s))));
    sheet.body.replaceChildren(h('p.shop-wallet', {}, `가진 동전 🪙 ${wallet.count}`), h('ul.goods', {}, list));
  }

  return {
    open(id) {
      cur = id;
      sheet.setTitle(shops[id].name);
      sheet.open();
      draw();
    },
    update() {
      const left = Math.max(player.buffLeft('speed'), player.buffLeft('jump'));
      const sec = Math.ceil(left);
      if (sec === shownSec) return;
      shownSec = sec;
      buffChip.hidden = sec <= 0;
      buffChip.textContent = `${buffEmoji} ${sec}초`;
    },
  };
}
