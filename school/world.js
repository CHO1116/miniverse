/**
 * 학교의 건물·운동장·나무·소품.
 * 움직이지 않는 것은 S로 (나중에 하나로 합쳐짐), 움직이는 것(시계 바늘·깃발·축구공·구름)은 scene에 만든다.
 */
import * as THREE from 'three';
import { textMaterial } from '../js/core/shapes.js';

export function buildSchool({ S, scene, colliders }) {
  const { box, cyl, cone, ball } = S;
  const solid = colliders.solid.bind(colliders);
  const camSolid = colliders.camSolid.bind(colliders);
  const flat = m => { m.castShadow = false; return m; };
  const group = (x, z, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; S.root.add(g); return g; };

  /* ---------- 땅 ---------- */
  flat(box(300, 0.2, 300, 0x7cbf5a, 0, -0.1, 0));
  flat(box(72, 0.1, 42, 0xd8b98b, 0, 0.05, 5));            // 운동장 흙
  flat(box(8, 0.11, 12, 0xbfb8aa, 0, 0.06, -16));          // 현관 앞 길
  const LINE = 0xffffff;                                    // 운동장 흰 선
  flat(box(60, 0.02, 0.25, LINE, 0, 0.11, -12));
  flat(box(60, 0.02, 0.25, LINE, 0, 0.11, 22));
  for (const x of [-30, 0, 30]) flat(box(0.25, 0.02, 34, LINE, x, 0.11, 5));
  flat(cyl(5, 5, 0.02, LINE, 0, 0.11, 5, undefined, 48));
  flat(cyl(4.75, 4.75, 0.03, 0xd8b98b, 0, 0.115, 5, undefined, 48));

  /* ---------- 학교 건물 ---------- */
  const CREAM = 0xf2e7d0, BAND = 0xc7b394, ROOF = 0x8c5a43, GLASS = 0x86bde0, FRAME = 0xffffff;
  const bz = -29, front = bz + 6;
  box(50, 14, 12, CREAM, 0, 7, bz);
  box(50.6, 0.5, 12.6, BAND, 0, 4.9, bz);
  box(50.6, 0.5, 12.6, BAND, 0, 9.6, bz);
  box(51.2, 0.7, 13.2, ROOF, 0, 14.3, bz);
  solid(0, bz, 50, 12, 15);

  for (let f = 0; f < 3; f++) {
    const y = 2.6 + f * 4.7;
    for (let x = -22; x <= 22; x += 4) {
      if (f === 0 && Math.abs(x) < 4) continue;          // 현관 자리
      box(2.7, 2.3, 0.15, FRAME, x, y, front + 0.05);
      box(2.3, 1.9, 0.2, GLASS, x, y, front + 0.08);
      box(0.12, 1.9, 0.25, FRAME, x, y, front + 0.1);
    }
    for (let z = bz - 4; z <= bz + 4; z += 4) {            // 옆면 창문
      for (const sx of [-1, 1]) box(0.2, 1.9, 2.3, GLASS, sx * 25.05, y, z);
    }
  }

  // 가운데 시계탑
  box(9, 6, 9, CREAM, 0, 17.5, bz + 1.5);
  box(9.6, 0.5, 9.6, BAND, 0, 14.9, bz + 1.5);
  cone(7.2, 4.5, ROOF, 0, 22.75, bz + 1.5, undefined, 4).rotation.y = Math.PI / 4;
  const clockZ = bz + 1.5 + 4.5;
  cyl(2.2, 2.2, 0.3, 0xffffff, 0, 17.5, clockZ + 0.1, undefined, 32).rotation.x = Math.PI / 2;
  cyl(2.45, 2.45, 0.2, 0x3b4a63, 0, 17.5, clockZ, undefined, 32).rotation.x = Math.PI / 2;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    box(0.14, i % 3 ? 0.25 : 0.45, 0.05, 0x23324a, Math.sin(a) * 1.85, 17.5 + Math.cos(a) * 1.85, clockZ + 0.28).rotation.z = -a;
  }
  const hourHand = new THREE.Group(); hourHand.position.set(0, 17.5, clockZ + 0.32); scene.add(hourHand);
  const minHand = new THREE.Group(); minHand.position.set(0, 17.5, clockZ + 0.36); scene.add(minHand);
  box(0.22, 1.1, 0.05, 0x23324a, 0, 0.5, 0, hourHand);
  box(0.14, 1.7, 0.05, 0x23324a, 0, 0.8, 0, minHand);
  ball(0.15, 0xc0392b, 0, 17.5, clockZ + 0.4);

  // 현관
  box(6, 4.2, 0.3, 0x6b4a33, 0, 2.1, front + 0.1);
  box(0.15, 4.2, 0.35, 0x3d2a1d, 0, 2.1, front + 0.15);
  box(5.6, 3.2, 0.32, GLASS, 0, 2.2, front + 0.12).scale.set(0.95, 0.9, 1);
  box(9, 0.4, 4, 0xe9e2d2, 0, 4.8, front + 2);
  for (const sx of [-1, 1]) cyl(0.25, 0.25, 4.6, 0xffffff, sx * 4, 2.3, front + 3.6);
  box(8, 0.25, 2, 0xcfc8ba, 0, 0.125, front + 1);
  box(8, 0.12, 1, 0xcfc8ba, 0, 0.06, front + 2.4);
  solid(-4, front + 3.6, 0.6, 0.6); solid(4, front + 3.6, 0.6, 0.6);

  // 현판
  box(6, 1.5, 0.15, textMaterial((c, w, h) => {
    c.fillStyle = '#1f3a5f'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#d9b860'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#fff'; c.font = 'bold 76px "Malgun Gothic", sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('학 교', w / 2, 68);
  }), 0, 6.1, front + 0.1);

  /* ---------- 국기 게양대 ---------- */
  cyl(0.6, 0.8, 0.5, 0xbbbbbb, -14, 0.25, -17);
  cyl(0.1, 0.13, 11, 0xdddddd, -14, 5.5, -17);
  ball(0.25, 0xd4af37, -14, 11.1, -17);
  const flagPivot = new THREE.Group(); flagPivot.position.set(-14, 10, -17); scene.add(flagPivot);
  const flag = box(2.6, 1.6, 0.05, 0x2f6fc9, 1.35, 0, 0, flagPivot);
  ball(0.35, 0xffffff, 1.35, 0, 0.03, flagPivot).scale.set(1, 1, 0.1);
  solid(-14, -17, 1.4, 1.4);

  /* ---------- 축구 골대 ---------- */
  const net = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
  for (const [x, dir] of [[-30, -1], [30, 1]]) {
    const g = group(x, 5);
    for (const z of [-3.5, 3.5]) cyl(0.1, 0.1, 2.4, 0xffffff, 0, 1.2, z, g);
    cyl(0.1, 0.1, 7.1, 0xffffff, 0, 2.4, 0, g).rotation.x = Math.PI / 2;
    for (const z of [-3.5, 3.5]) cyl(0.06, 0.06, 1.6, 0xeeeeee, dir * 0.8, 0.05, z, g).rotation.z = Math.PI / 2;
    flat(box(0.05, 2.4, 7, net, dir * 1.6, 1.2, 0, g));
    solid(x + dir * 0.8, 5 - 3.5, 1.8, 0.4); solid(x + dir * 0.8, 5 + 3.5, 1.8, 0.4); solid(x + dir * 1.6, 5, 0.4, 7);
  }
  const soccerBall = ball(0.3, 0xffffff, 4, 0.3, 8, scene);
  soccerBall.userData = { vx: 0, vz: 0 };

  /* ---------- 농구 골대 ---------- */
  {
    const x = -36, z = -8;
    cyl(0.15, 0.18, 4, 0x3c6e9e, x, 2, z);
    box(0.15, 1.3, 1.9, 0xffffff, x + 0.4, 4.2, z);
    box(0.17, 0.5, 0.6, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x111111 }), x + 0.42, 3.9, z);
    cyl(0.35, 0.35, 0.05, new THREE.MeshLambertMaterial({ color: 0xe67e22, side: THREE.DoubleSide }), x + 0.85, 3.7, z, undefined, 20, true);
    ball(0.25, 0xd35400, x + 2, 0.25, z + 1.5);
    solid(x, z, 0.6, 0.6);
  }

  /* ---------- 놀이기구 (미끄럼틀) ---------- */
  {
    const x = 36, z = -6, corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [dx, dz] of corners) cyl(0.12, 0.12, 2.6, 0xe74c3c, x + dx, 1.3, z + dz);
    box(2.4, 0.2, 2.4, 0xf1c40f, x, 2.5, z);
    cone(2, 1.4, 0x3498db, x, 4.2, z, undefined, 4).rotation.y = Math.PI / 4;
    for (const [dx, dz] of corners) cyl(0.06, 0.06, 1.0, 0xe74c3c, x + dx, 3.0, z + dz);
    box(1.2, 0.15, 4.6, 0x2ecc71, x, 1.3, z + 3.1).rotation.x = 0.55;
    for (let i = 0; i < 5; i++) box(1.2, 0.08, 0.12, 0xf39c12, x, 0.4 + i * 0.5, z - 1.5);
    solid(x, z + 1.2, 2.8, 6.6);
  }

  /* ---------- 나무 ---------- */
  function pine(x, z, s = 1) {
    cyl(0.25 * s, 0.35 * s, 1.6 * s, 0x7a5233, x, 0.8 * s, z);
    cone(1.8 * s, 2.6 * s, 0x3f8f4a, x, 2.6 * s, z);
    cone(1.4 * s, 2.2 * s, 0x4aa356, x, 3.8 * s, z);
    cone(0.9 * s, 1.8 * s, 0x58b864, x, 4.9 * s, z);
    solid(x, z, 0.9 * s, 0.9 * s);
    camSolid(x, z, 3.4 * s, 6 * s);
  }
  function roundTree(x, z, s = 1, c = 0x5fae4e) {
    cyl(0.25 * s, 0.35 * s, 2.4 * s, 0x7a5233, x, 1.2 * s, z);
    ball(1.6 * s, c, x, 3.2 * s, z);
    ball(1.1 * s, c, x + 0.9 * s, 2.8 * s, z + 0.4 * s);
    ball(1.0 * s, c, x - 0.8 * s, 3.0 * s, z - 0.5 * s);
    solid(x, z, 0.9 * s, 0.9 * s);
    camSolid(x, z, 3.6 * s, 4.8 * s);
  }
  for (let x = -40; x <= 40; x += 8) (Math.abs(x / 8) % 2 ? pine : roundTree)(x, 30, 1 + (x % 3) * 0.05);
  for (let z = -12; z <= 22; z += 8) { roundTree(-41, z, 1.05, 0x6cbf58); pine(41, z + 4, 1.1); }
  roundTree(-34, -30, 1.2, 0xe8a1b8); roundTree(-30, -34, 1, 0xf0b3c6);   // 벚나무
  roundTree(32, -30, 1.2, 0xe8a1b8); roundTree(37, -33, 1, 0xf0b3c6);
  pine(-40, -20, 1.2); pine(40, -22, 1.2);

  /* ---------- 벤치 ---------- */
  function bench(x, z, rot = 0) {
    const g = group(x, z, rot);
    box(2.4, 0.12, 0.6, 0xb07a45, 0, 0.55, 0, g);
    box(2.4, 0.5, 0.1, 0xb07a45, 0, 0.95, -0.28, g);
    for (const dx of [-1, 1]) box(0.1, 0.55, 0.5, 0x555555, dx * 1.05, 0.27, 0, g);
    const [w, d] = Math.abs(Math.sin(rot)) > 0.5 ? [0.8, 2.6] : [2.6, 0.8];
    solid(x, z, w, d);
  }
  for (const x of [-20, -10, 10, 20]) bench(x, 26.5);
  bench(-38, 8, Math.PI / 2); bench(38, 12, -Math.PI / 2);

  /* ---------- 울타리와 교문 ---------- */
  const FENCE = 0x2e7d5b;
  function fenceLine(x0, z0, x1, z1, gap) {
    const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 3);
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
      if (gap && gap(x, z)) continue;
      cyl(0.1, 0.1, 1.4, FENCE, x, 0.7, z, undefined, 8);
    }
    const horiz = Math.abs(z1 - z0) < 0.01;
    const seg = (a, b) => {
      const l = b - a, m = (a + b) / 2;
      for (const y of [0.5, 1.15]) horiz ? box(l, 0.1, 0.08, FENCE, m, y, z0) : box(0.08, 0.1, l, FENCE, x0, y, m);
    };
    if (horiz && gap) { seg(x0, -5); seg(5, x1); } else seg(horiz ? x0 : z0, horiz ? x1 : z1);
  }
  fenceLine(-45, 35, 45, 35, x => Math.abs(x) < 5);
  fenceLine(-45, -40, 45, -40);
  fenceLine(-45, -40, -45, 35);
  fenceLine(45, -40, 45, 35);
  for (const sx of [-1, 1]) { box(1.2, 3, 1.2, 0xa89f91, sx * 5.6, 1.5, 35); ball(0.5, 0xd9d2c4, sx * 5.6, 3.4, 35); }

  /* ---------- 구름 (움직임) ---------- */
  const clouds = [];
  const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x888888 });
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const s = new THREE.Mesh(new THREE.SphereGeometry(2 + Math.random() * 2, 12, 10), cloudMat);
      s.position.set(k * 2.6 - 4, Math.random() * 1.2, Math.random() * 2);
      g.add(s);
    }
    g.position.set(-120 + Math.random() * 240, 35 + Math.random() * 15, -90 + Math.random() * 130);
    g.userData.v = 0.6 + Math.random() * 0.8;
    scene.add(g); clouds.push(g);
  }

  /* ---------- 매 프레임 ---------- */
  function kickBall(dt, player) {
    const u = soccerBall.userData, b = soccerBall.position, p = player.position;
    const dx = b.x - p.x, dz = b.z - p.z, d = Math.hypot(dx, dz);
    if (d < 0.8 && player.moving && p.y < 0.6) {
      const sp = Math.max(player.curSpeed, 3) * 1.4;
      u.vx = dx / d * sp; u.vz = dz / d * sp;
    }
    if (!u.vx && !u.vz) return;
    b.x += u.vx * dt; b.z += u.vz * dt;
    const hit = colliders.resolve(b, 0.3);
    if (hit.x) u.vx *= -0.6;
    if (hit.z) u.vz *= -0.6;
    soccerBall.rotation.x += u.vz * dt / 0.3; soccerBall.rotation.z -= u.vx * dt / 0.3;
    const f = Math.max(0, 1 - dt * 1.2); u.vx *= f; u.vz *= f;
    if (Math.hypot(u.vx, u.vz) < 0.05) u.vx = u.vz = 0;
  }

  return {
    update(dt, t, { player }) {
      kickBall(dt, player);
      flagPivot.rotation.y = Math.sin(t * 2.2) * 0.18;
      flag.rotation.y = Math.sin(t * 3.1) * 0.12;
      for (const c of clouds) { c.position.x += c.userData.v * dt; if (c.position.x > 130) c.position.x = -130; }
      const now = new Date(), m = now.getMinutes() + now.getSeconds() / 60, hr = (now.getHours() % 12) + m / 60;
      minHand.rotation.z = -m / 60 * Math.PI * 2;
      hourHand.rotation.z = -hr / 12 * Math.PI * 2;
    },
  };
}
