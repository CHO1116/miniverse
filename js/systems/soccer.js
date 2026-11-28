/**
 * 축구 골 넣기 미니게임 "골키퍼를 이겨라".
 * 민준에게 말을 걸어 시작 → 3·2·1 → 30초 동안 골키퍼를 피해 골을 넣는다.
 * 골키퍼는 늘 서 있고 공의 높이(z)를 따라 좌우로 움직이며, 닿은 공을 쳐 낸다.
 * 공은 장소(world)가 만든 것을 그대로 쓰고, 차는 동작도 world가 맡는다.
 */
import { makePerson, animatePerson } from '../core/person.js';
import { labelSprite } from '../core/shapes.js';
import { store, recordOf } from '../core/store.js';
import { audio, sfx } from '../core/audio.js';
import { h, button } from '../ui/dom.js';
import { createCountdown } from './countdown.js';

const KEEPER_R = 0.8;

export function createSoccer({ S, scene, cfg, ball, player, cam, hud, wallet }) {
  const u = ball.userData;
  const { goal, keeper: kc } = cfg;

  /* ---------- 골키퍼 ---------- */
  const keeper = makePerson(S, scene, { shirt: 0xf1c40f, pants: 0x23324a, hair: 0x2b1d14, scale: 1.1 });
  keeper.g.position.set(kc.x, 0, (kc.z0 + kc.z1) / 2);
  keeper.g.rotation.y = -Math.PI / 2;
  const tag = labelSprite('골키퍼 형');
  tag.position.set(0, 2.95, 0);
  keeper.g.add(tag);
  for (const a of keeper.arms) a.rotation.z = 0;

  /* ---------- 화면 표시 ---------- */
  const scoreEl = h('b');
  const timeEl = h('b');
  const panel = h('div.chip.race', { hidden: true }, '⚽ ', scoreEl, h('span.sep', {}, '·'), '⏱ ', timeEl,
    button('.race-stop', { onclick: () => stop('그만뒀어요') }, '그만'));
  hud.sub.append(panel);

  const cd = createCountdown(hud);
  let state = 'idle', left = 0, score = 0, resetAt = -1, clock = 0;

  function placeBall() {
    ball.position.set(cfg.spot[0], 0.3, cfg.spot[1]);
    u.vx = u.vz = 0;
  }

  function start() {
    if (state !== 'idle') return;
    state = 'countdown';
    score = 0; left = cfg.time; resetAt = -1;
    player.teleport(cfg.start[0], cfg.start[1], Math.PI / 2);
    player.frozen = true;
    cam.behind();
    placeBall();
    scoreEl.textContent = '0';
    timeEl.textContent = String(cfg.time);
    panel.hidden = false;
    hud.hideHint();
    const r = recordOf(cfg.key);
    hud.toast(r ? `최고 기록 ${r.best}골 · 구석을 노려 보세요!` : '공을 몰고 가서 골대 구석을 노려 보세요!', { ms: 3000 });
    cd.start(() => { state = 'playing'; player.frozen = false; });
  }

  function stop(msg) {
    state = 'idle';
    player.frozen = false;
    panel.hidden = true;
    cd.cancel();
    if (msg) { sfx.fail(); hud.toast(msg); }
  }

  function finish() {
    stop();
    const prev = recordOf(cfg.key);
    const isBest = !prev || score > prev.best;
    if (isBest && score > 0) store.update(d => { d.records[cfg.key] = { best: score }; });
    sfx.complete();
    hud.big(`⚽ ${score}골!`);
    setTimeout(() => { if (state === 'idle') hud.big(''); }, 2200);
    hud.toast(isBest && prev && score > 0 ? '최고 기록을 깼어요!' : score ? '잘했어요!' : '아깝다! 다시 도전해 봐요', { kind: score ? 'gold' : '', ms: 3500 });
    wallet.earn(score * cfg.coinsPerGoal, cfg.name);
    placeBall();
  }

  const thud = () => audio.burst({ type: 'lowpass', freq: 500, vol: 0.5, dur: 0.12 });

  return {
    get active() { return state !== 'idle'; },
    start,
    stop,
    update(dt, t) {
      clock = t;
      const k = keeper.g.position, b = ball.position;

      // 골키퍼: 공 쪽으로 따라 움직인다 (공이 멀면 가운데로)
      const near = b.x > 12 && state !== 'countdown';
      const want = near ? Math.max(kc.z0, Math.min(kc.z1, b.z)) : (kc.z0 + kc.z1) / 2;
      const dz = want - k.z, step = Math.sign(dz) * Math.min(Math.abs(dz), kc.speed * dt);
      k.z += step;
      animatePerson(keeper, dt, Math.abs(step) > 1e-3, kc.speed);
      keeper.g.rotation.y = -Math.PI / 2;
      for (const a of keeper.arms) a.rotation.z = (a === keeper.arms[0] ? 1 : -1) * 0.6;   // 팔 벌리기

      // 공이 골키퍼에 닿으면 쳐 낸다
      const ex = b.x - k.x, ez = b.z - k.z, e = Math.hypot(ex, ez);
      if (e < KEEPER_R && b.y < 2.5) {
        const nx = e > 1e-4 ? ex / e : -1, nz = e > 1e-4 ? ez / e : 0;
        b.x = k.x + nx * KEEPER_R; b.z = k.z + nz * KEEPER_R;
        const sp = Math.max(4, Math.hypot(u.vx, u.vz) * 0.6);
        u.vx = -Math.abs(nx * sp) - 1.5; u.vz = nz * sp;
        thud();
      }
      // 플레이어도 골키퍼를 통과하지 못한다
      const p = player.position, px = p.x - k.x, pz = p.z - k.z, pd = Math.hypot(px, pz);
      if (pd < 0.9 && pd > 1e-4) { p.x = k.x + px / pd * 0.9; p.z = k.z + pz / pd * 0.9; }

      if (state === 'countdown') { cd.update(dt); return; }
      if (state !== 'playing') return;

      left -= dt;
      timeEl.textContent = String(Math.max(0, Math.ceil(left)));
      if (resetAt >= 0 && clock >= resetAt) { resetAt = -1; placeBall(); }
      if (resetAt < 0 && b.x > goal.x0 && b.x < goal.x1 && b.z > goal.z0 && b.z < goal.z1) {
        score++;
        scoreEl.textContent = String(score);
        sfx.checkpoint(); sfx.pickup();
        hud.big('골!');
        setTimeout(() => { if (state === 'playing') hud.big(''); }, 700);
        resetAt = clock + 0.8;
      }
      if (left <= 0) finish();
    },
  };
}
