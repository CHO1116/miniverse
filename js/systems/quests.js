/**
 * 부탁(퀘스트)과 말 걸기.
 * 사람에게 말을 걸면 talk(id)가 불리고, 상황에 맞는 대화를 고른다:
 *   전해 줄 물건 → 끝낼 수 있는 부탁 → 새 부탁 → 진행 중인 부탁 → 가게 인사 / 잡담
 * 부탁 상태는 저장소에 'new' → 'active' → ('ready') → 'done' 으로 남는다.
 */
import { store, questState, setQuest, collectedIn, recordOf } from '../core/store.js';
import { medalRank } from '../data/medals.js';
import { sfx } from '../core/audio.js';
import { Pickup } from './pickup.js';
import { h, josa } from '../ui/dom.js';

export function createQuests({ S, scene, place, people, dialog, hud, notebook, wallet, shop, soccer, player }) {
  const quests = place.quests || [];
  const pickups = new Map();
  const st = q => questState(q.id);
  const available = q => st(q) === 'new' && (!q.requires || questState(q.requires) === 'done');

  function goalMet(g) {
    if (g.type === 'collect') return collectedIn(g.place).length >= g.count;
    const r = recordOf(g.key);
    if (!r) return false;
    if (g.type === 'medal') return medalRank(r.medal) >= medalRank(g.medal);
    if (g.type === 'best') return r.best >= g.min;
    return false;
  }

  /* ---------- 상태가 바뀔 때마다 맞춰 주기 ---------- */
  function sync() {
    // 목표형 부탁: 목표를 이루면 '끝낼 수 있음'으로
    for (const q of quests) {
      if (q.kind === 'goal' && st(q) === 'active' && goalMet(q.goal)) {
        setQuest(q.id, 'ready');
        hud.toast(`📜 ${q.title}: 해냈어요! ${people.nameOf(q.giver)}에게 알려 주세요`, { kind: 'new', ms: 4000 });
        notebook.ping({ tab: 'quests' });
        return;                      // setQuest가 다시 sync를 부른다
      }
    }
    // 잃어버린 물건: 찾는 중일 때만 세상에 놓는다
    for (const q of quests) {
      if (q.kind !== 'fetch') continue;
      const want = st(q) === 'active';
      if (want && !pickups.has(q.id)) {
        pickups.set(q.id, new Pickup({ S, scene, model: q.item.model, pos: q.item.pos, glow: 0xb8f0ff, onPick: () => found(q) }));
      } else if (!want && pickups.has(q.id) && !pickups.get(q.id).picking) {
        pickups.get(q.id).remove();         // 주운 게 아니라 다른 이유로 끝났을 때
        pickups.delete(q.id);
      }
    }
    // 머리 위 ❗
    for (const def of place.people) {
      const id = def.id;
      const ready = quests.some(q => (q.giver === id && st(q) === 'ready') || (q.kind === 'deliver' && q.to === id && st(q) === 'active'));
      const offer = quests.some(q => q.giver === id && available(q));
      people.setMarker(id, ready ? 'ready' : offer ? 'offer' : null);
    }
    notebook.refresh();
  }
  store.subscribe(sync);

  function found(q) {
    setQuest(q.id, 'ready');
    sfx.pickup();
    hud.toast(`${q.item.emoji} ${josa(q.item.name, '을', '를')} 찾았어요! ${people.nameOf(q.giver)}에게 돌려주세요`, { ms: 4000 });
    notebook.ping({ tab: 'quests' });
  }

  function accept(q, def, extra) {
    setQuest(q.id, 'active');
    sfx.unlock();
    hud.toast(`📜 새 부탁: ${q.title}`, { kind: 'new' });
    notebook.ping({ tab: 'quests' });
    dialog.show({ name: def.name, lines: q.say.accept, choices: extra });
  }

  function complete(q) {
    setQuest(q.id, 'done');
    sfx.complete();
    wallet.earn(q.reward, `${q.title} 완료`);
    notebook.ping({ dot: false, tab: 'quests' });
  }

  /* ---------- 말 걸기 ---------- */
  function talk(id) {
    const def = place.people.find(p => p.id === id);
    if (!def) return;
    const say = (lines, choices) => dialog.show({ name: def.name, lines, choices });

    // 이 사람에게서 할 수 있는 다른 일 (가게, 미니게임)
    const extra = [];
    if (def.shop) extra.push({ label: '🛒 물건 보기', action: () => shop.open(def.shop) });
    if (def.activity === 'soccer' && soccer) extra.push({ label: '⚽ 골 넣기 시작!', action: () => soccer.start() });
    if (extra.length) extra.push({ label: '다음에' });

    const deliver = quests.find(q => q.kind === 'deliver' && q.to === id && st(q) === 'active');
    if (deliver) return say(deliver.say.deliver, [{ label: '천만에요!', action: () => complete(deliver) }]);

    const ready = quests.find(q => q.giver === id && st(q) === 'ready');
    if (ready) return say(ready.say.ready, [{ label: '고마워요!', action: () => complete(ready) }]);

    const offer = quests.find(q => q.giver === id && available(q));
    if (offer) return say(offer.say.offer, [{ label: '좋아, 해 볼게!', action: () => accept(offer, def, extra) }, { label: '다음에' }]);

    const waiting = quests.find(q => q.giver === id && st(q) === 'active');
    if (waiting) return say(waiting.say.waiting, extra);

    if (def.shop) return say(place.shops[def.shop].greet, extra);
    return say([def.chat[Math.floor(Math.random() * def.chat.length)]], extra);
  }

  /* ---------- 📒 수첩의 부탁 탭 ---------- */
  notebook.addTab({
    id: 'quests',
    title: () => `부탁 ${quests.filter(q => ['active', 'ready'].includes(st(q))).length}`,
    render() {
      const order = { ready: 0, active: 1, done: 2 };
      const mine = quests.filter(q => st(q) !== 'new').sort((a, b) => order[st(a)] - order[st(b)]);
      if (!mine.length) return h('p.empty', {}, '아직 받은 부탁이 없어요. 머리 위에 ❗가 뜬 사람에게 말을 걸어 보세요.');
      return h('ul.item-list', {}, mine.map(q => {
        const s = st(q);
        const giver = people.nameOf(q.giver);
        const note = s === 'done' ? `끝! 🪙 ${q.reward}`
          : s === 'ready' ? `✅ ${giver}에게 가서 말을 걸어요`
          : q.hint;
        return h(`li.item-row.quest-row${s === 'done' ? '.done' : s === 'ready' ? '.got' : ''}`, {},
          h('span.item-emoji', {}, s === 'done' ? '✔️' : q.emoji),
          h('span.item-text', {}, h('b', {}, `${q.title} · ${giver}`), h('small', {}, note)));
      }));
    },
  });

  sync();

  return {
    talk,
    update(dt, t) {
      for (const [id, p] of pickups) {
        p.update(dt, t, player.position);
        if (p.done) pickups.delete(id);
      }
    },
  };
}
