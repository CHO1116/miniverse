/** 학교 배경음: 바람, 멀리서 들리는 아이들 소리, 종소리, 새소리 */
export function schoolAmbient(a) {
  const { ctx, master, noise } = a;

  const loop = ({ rate = 1, filter, freq, q = 1, gain, lfoRate, lfoGain }) => {
    const src = ctx.createBufferSource(); src.buffer = noise; src.loop = true; src.playbackRate.value = rate;
    const f = ctx.createBiquadFilter(); f.type = filter; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.value = gain;
    const lfo = ctx.createOscillator(); lfo.frequency.value = lfoRate;
    const lg = ctx.createGain(); lg.gain.value = lfoGain;
    lfo.connect(lg).connect(g.gain);
    src.connect(f).connect(g).connect(master);
    src.start(); lfo.start();
  };
  loop({ filter: 'lowpass', freq: 420, gain: 0.06, lfoRate: 0.08, lfoGain: 0.04 });                         // 바람
  loop({ rate: 0.7, filter: 'bandpass', freq: 900, q: 1.2, gain: 0.012, lfoRate: 0.31, lfoGain: 0.008 });   // 웅성거림

  // 학교 종소리 (딩동댕동)
  const notes = [659.25, 523.25, 587.33, 392.0, 392.0, 587.33, 659.25, 523.25];
  notes.forEach((f, i) => a.bell(f, 0.3 + i * 0.62 + (i >= 4 ? 0.5 : 0), i === 3 || i === 7 ? 3 : 1.8));

  // 새소리: 화면이 숨겨져 있으면 쉰다
  function bird() {
    if (!a.live || document.hidden) return;
    let t = ctx.currentTime + 0.05;
    const base = 2600 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 4);
    const out = ctx.createGain(); out.gain.value = 0.05;
    if (ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner(); pan.pan.value = Math.random() * 1.6 - 0.8;
      out.connect(pan).connect(master);
    } else out.connect(master);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(base, t);
      o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.4), t + 0.07);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(1, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
      o.connect(g).connect(out); o.start(t); o.stop(t + 0.1);
      t += 0.11 + Math.random() * 0.06;
    }
  }
  (function schedule() { setTimeout(() => { bird(); schedule(); }, 2500 + Math.random() * 5500); })();
}
