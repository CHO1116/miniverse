/**
 * Web Audio로 소리를 합성한다 (음원 파일 없음).
 * 공용 효과음은 여기에, 장소마다 다른 배경음은 onAmbient로 등록한다.
 * 브라우저 정책상 사용자가 처음 화면을 누르거나 키를 눌러야 소리가 시작된다.
 */
import { store } from './store.js';

const VOLUME = 0.8;

class AudioEngine {
  ctx = null;
  master = null;
  noise = null;
  #ambients = [];
  #listeners = new Set();

  get muted() { return store.get().settings.muted; }
  /** 'off'(아직 시작 전) | 'muted' | 'on' */
  get state() { return !this.ctx ? 'off' : this.muted ? 'muted' : 'on'; }
  /** 지금 소리를 내도 되는가 */
  get live() { return !!this.ctx && !this.muted; }
  onChange(fn) { this.#listeners.add(fn); }
  #emit() { for (const f of this.#listeners) f(this.state); }

  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : VOLUME;
    this.master.connect(this.ctx.destination);
    this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const fn of this.#ambients) fn(this);
    this.#emit();
  }

  /** 소리가 시작될 때 한 번 불린다 (이미 시작됐으면 바로) */
  onAmbient(fn) {
    this.#ambients.push(fn);
    if (this.ctx) fn(this);
  }

  toggle() {
    if (!this.ctx) {
      store.update(s => { s.settings.muted = false; });
      this.start();
      return;
    }
    store.update(s => { s.settings.muted = !s.settings.muted; });
    this.master.gain.setTargetAtTime(this.muted ? 0 : VOLUME, this.ctx.currentTime, 0.05);
    this.#emit();
  }

  /* ---------- 합성 도우미 ---------- */

  /** 음 하나. f1을 주면 f0에서 f1로 미끄러진다. */
  tone({ f0, f1 = f0, at = 0, dur = 0.2, vol = 0.12, type = 'sine', out = this.master }) {
    if (!this.live) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.75);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }

  /** 걸러낸 잡음 한 번 (발소리, 착지음 등) */
  burst({ type = 'bandpass', freq = 400, q = 1, vol = 0.3, dur = 0.1 }) {
    if (!this.live) return;
    const t = this.ctx.currentTime;
    const s = this.ctx.createBufferSource(); s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    s.start(t, Math.random() * 1.5, dur + 0.02);
  }

  /** 종처럼 울리는 음 (배음 섞기) */
  bell(freq, at = 0, len = 2, vol = 0.18) {
    if (!this.live) return;
    const t = this.ctx.currentTime + at;
    const g = this.ctx.createGain(); g.connect(this.master);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    for (const [mul, v] of [[1, 1], [2.01, 0.35], [3.02, 0.12]]) {
      const o = this.ctx.createOscillator(); o.frequency.value = freq * mul;
      const og = this.ctx.createGain(); og.gain.value = v;
      o.connect(og).connect(g); o.start(t); o.stop(t + len);
    }
  }
}

export const audio = new AudioEngine();

/* ---------- 공용 효과음 ---------- */
const C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5;

export const sfx = {
  jump: () => audio.tone({ f0: 260, f1: 620, dur: 0.2, vol: 0.12, type: 'triangle' }),
  land: () => audio.burst({ type: 'lowpass', freq: 260, vol: 0.6, dur: 0.16 }),
  step: run => audio.burst({ freq: 350 + Math.random() * 250, q: 0.9, vol: run ? 0.35 : 0.25, dur: 0.09 }),
  /** 물건 근처에 왔을 때 작은 반짝 소리 */
  sparkle: () => { audio.tone({ f0: 2093, dur: 0.12, vol: 0.04 }); audio.tone({ f0: 2637, at: 0.08, dur: 0.16, vol: 0.035 }); },
  pickup: () => [C5, E5, G5, C6].forEach((f, i) => audio.tone({ f0: f, at: i * 0.07, dur: 0.25, vol: 0.12, type: 'triangle' })),
  complete: () => [C5, E5, G5, C6, G5, C6].forEach((f, i) => audio.tone({ f0: f, at: i * 0.12, dur: i === 5 ? 0.8 : 0.3, vol: 0.13, type: 'triangle' })),
  unlock: () => [G5, C6].forEach((f, i) => audio.bell(f, i * 0.12, 1.2, 0.1)),
  beep: () => audio.tone({ f0: 660, dur: 0.18, vol: 0.14, type: 'square' }),
  go: () => audio.tone({ f0: 1320, dur: 0.45, vol: 0.14, type: 'square' }),
  checkpoint: () => audio.tone({ f0: 880, f1: 1320, dur: 0.18, vol: 0.12, type: 'triangle' }),
  fail: () => [392, 330, 262].forEach((f, i) => audio.tone({ f0: f, at: i * 0.16, dur: 0.3, vol: 0.12, type: 'triangle' })),
  click: () => audio.tone({ f0: 1200, dur: 0.05, vol: 0.05 }),
};
