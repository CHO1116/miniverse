/**
 * 달리기 미니게임.
 * 출발 발판을 밟으면 3·2·1 뒤 출발 → 빛기둥을 차례로 지나 → 출발 발판으로 돌아오면 끝.
 * 걸린 시간으로 메달을 주고 최고 기록을 저장한다.
 *
 * 상태: idle → countdown → running → idle (발판에서 한 번 벗어나야 다시 시작)
 */
import * as THREE from 'three';
import { glowMat, textMaterial } from '../core/shapes.js';
import { store, recordOf } from '../core/store.js';
import { sfx } from '../core/audio.js';
import { medalFor, medalInfo, medalRank } from '../data/medals.js';
import { h, button } from '../ui/dom.js';

const PAD_R = 1.8;
const CP_R = 2.2;           // 빛기둥에 이만큼 가까워지면 통과
const fmt = s => s.toFixed(1);

export function createRace({ S, scene, race, player, cam, hud }) {
  const [sx, sz] = race.start;
  const route = [...race.checkpoints, race.start];      // 마지막은 출발점으로 돌아오기

  /* ---------- 출발 발판과 안내판 (움직이지 않으니 S로 만들어 합쳐지게) ---------- */
  S.cyl(PAD_R, PAD_R, 0.06, 0xffffff, sx, 0.12, sz, undefined, 32).castShadow = false;
  S.cyl(PAD_R - 0.3, PAD_R - 0.3, 0.07, 0xe4573d, sx, 0.125, sz, undefined, 32).castShadow = false;
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    S.box(0.5, 0.075, 0.5, 0xffffff, sx + Math.sin(a) * 0.55, 0.13, sz + Math.cos(a) * 0.55).castShadow = false;
  }
  const signX = sx - 3.2;
  S.cyl(0.09, 0.09, 2.4, 0x8c8c8c, signX, 1.2, sz, undefined, 8);
  S.box(3.2, 1.1, 0.12, textMaterial((c, w, hh) => {
    c.fillStyle = '#fff8e8'; c.fillRect(0, 0, w, hh);
    c.strokeStyle = '#e4573d'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, hh - 10);
    c.fillStyle = '#23324a'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = 'bold 52px "Malgun Gothic", sans-serif'; c.fillText(`🏁 ${race.name}`, w / 2, hh * 0.38);
    c.font = '30px "Malgun Gothic", sans-serif'; c.fillText('빨간 발판을 밟으면 출발!', w / 2, hh * 0.76);
  }, 512, 176), signX, 2.6, sz);

  /* ---------- 빛기둥: 다음 목표(진하게)와 그다음 목표(흐리게) ---------- */
  const pillar = (color, opacity) => {
    const m = glowMat(color, opacity);
    m.side = THREE.DoubleSide;
    const mesh = S.cyl(CP_R * 0.8, CP_R * 0.8, 8, m, 0, 4, 0, scene, 24, true);
    mesh.castShadow = mesh.receiveShadow = false;
    mesh.visible = false;
    return mesh;
  };
  const next = pillar(0xff8a3d, 0.4);
  const after = pillar(0xffd27a, 0.12);

  /* ---------- 화면 표시 ---------- */
  const time = h('b');
  const progress = h('span');
  const panel = h('div.chip.race', { hidden: true }, '⏱ ', time, h('span.sep', {}, '·'), '🚩 ', progress,
    button('.race-stop', { onclick: () => stop('그만뒀어요') }, '그만'));
  hud.sub.append(panel);

  let state = 'idle', clock = 0, idx = 0, countdown = 0, lastBig = '', armed = true;
  const onPad = () => Math.hypot(player.position.x - sx, player.position.z - sz) < PAD_R - 0.2;

  function showTargets() {
    const a = route[idx], b = route[idx + 1];
    next.visible = !!a;
    if (a) next.position.set(a[0], 4, a[1]);
    after.visible = !!b;
    if (b) after.position.set(b[0], 4, b[1]);
    progress.textContent = `${idx}/${route.length}`;
  }

  function begin() {
    state = 'countdown';
    countdown = 3.2;
    lastBig = '';
    const [fx, fz] = route[0];
    player.teleport(sx, sz, Math.atan2(fx - sx, fz - sz));
    player.frozen = true;
    cam.behind();
    idx = 0; clock = 0;
    time.textContent = fmt(0);
    panel.hidden = false;
    hud.hideHint();
    showTargets();
    const r = recordOf(race.key);
    if (r) hud.toast(`최고 기록 ${fmt(r.best)}초 ${medalInfo(r.medal)?.emoji ?? ''}`, { ms: 2500 });
  }

  function stop(msg) {
    state = 'idle';
    player.frozen = false;
    panel.hidden = true;
    next.visible = after.visible = false;
    hud.big('');
    if (msg) { sfx.fail(); hud.toast(msg); }
  }

  function finish() {
    const sec = clock;
    stop();
    const medal = medalFor(sec, race.medals);
    const prev = recordOf(race.key);
    const isBest = !prev || sec < prev.best;
    if (isBest) {
      store.update(d => { d.records[race.key] = { best: sec, medal: medalFor(sec, race.medals) }; });
    }
    sfx.complete();
    const m = medalInfo(medal);
    hud.big(`${m ? m.emoji + ' ' : ''}${fmt(sec)}초`);
    setTimeout(() => { if (state === 'idle') hud.big(''); }, 2200);
    const lines = [m ? `${m.name}!` : '완주했어요!'];
    if (isBest && prev) lines.push('최고 기록을 깼어요!');
    if (!m) lines.push(`${medalInfo('bronze').emoji} ${race.medals.bronze}초 안에 들어오면 메달!`);
    else if (medalRank(medal) < medalRank('gold')) {
      const up = ['silver', 'gold'].find(id => medalRank(id) > medalRank(medal));
      lines.push(`${medalInfo(up).emoji} ${race.medals[up]}초 안이면 ${medalInfo(up).name}`);
    }
    hud.toast(lines.join(' '), { kind: m ? 'gold' : '', ms: 4500 });
  }

  return {
    get active() { return state !== 'idle'; },
    stop,
    update(dt, t) {
      if (state === 'idle') {
        if (!onPad()) armed = true;
        else if (armed && player.grounded && !player.frozen) { armed = false; begin(); }
        return;
      }
      next.material.opacity = 0.32 + Math.sin(t * 6) * 0.1;
      next.rotation.y += dt;

      if (state === 'countdown') {
        countdown -= dt;
        const label = countdown > 2.2 ? '3' : countdown > 1.2 ? '2' : countdown > 0.2 ? '1' : '출발!';
        if (label !== lastBig) {
          lastBig = label;
          hud.big(label);
          label === '출발!' ? sfx.go() : sfx.beep();
          if (label === '출발!') { state = 'running'; player.frozen = false; setTimeout(() => { if (state === 'running') hud.big(''); }, 700); }
        }
        return;
      }

      clock += dt;
      time.textContent = fmt(clock);
      if (clock > race.limit) { stop('시간이 다 됐어요. 다시 도전해 봐요!'); return; }
      const [cx, cz] = route[idx];
      if (Math.hypot(player.position.x - cx, player.position.z - cz) < CP_R) {
        idx++;
        if (idx >= route.length) { finish(); return; }
        sfx.checkpoint();
        showTargets();
      }
    },
  };
}
