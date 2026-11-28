/**
 * 교문 밖 동네: 찻길과 횡단보도, 버스 정류장, 문구점·분식집, 놀이터, 집들.
 * 학교와 같은 장면이라 교문을 지나면 바로 이어진다 (z가 클수록 남쪽, 교문은 z=35).
 */
import * as THREE from 'three';
import { textMaterial } from '../js/core/shapes.js';
import { createProps } from '../js/models/props.js';

const SIDEWALK = 0xcfc9be, CURB = 0xe6e2da, ROAD = 0x4a4f57, PAVE = 0xd7cfc2;
const GLASS = 0x86bde0, FRAME = 0xffffff;

export function buildTown({ S, scene, colliders }) {
  const { box, cyl, cone, ball } = S;
  const P = createProps({ S, colliders });
  const solid = colliders.solid.bind(colliders);
  const flat = m => { m.castShadow = false; return m; };

  /* ---------- 인도와 찻길 ---------- */
  flat(box(100, 0.12, 9, SIDEWALK, 0, 0.06, 40));          // 북쪽 인도 (학교 울타리 앞)
  flat(box(130, 0.1, 11, ROAD, 0, 0.05, 50));              // 찻길
  flat(box(100, 0.12, 8.5, SIDEWALK, 0, 0.06, 59.75));     // 남쪽 인도 + 가게 앞
  for (const z of [44.5, 55.5]) flat(box(100, 0.18, 0.35, CURB, 0, 0.09, z));
  for (let x = -60; x <= 60; x += 5) if (Math.abs(x) > 5) flat(box(2.4, 0.02, 0.2, 0xf1c40f, x, 0.105, 50));
  for (let i = 0; i < 8; i++) flat(box(7, 0.02, 0.65, 0xffffff, 0, 0.105, 45.5 + i * 1.3));   // 횡단보도
  flat(box(6, 0.1, 13, PAVE, 0, 0.05, 70.5));               // 놀이터 가는 길

  // 보행자 신호등 (초록·빨강이 번갈아 켜짐)
  const red = new THREE.MeshLambertMaterial({ color: 0x5a1a1a, emissive: 0xff3b30, emissiveIntensity: 0 });
  const green = new THREE.MeshLambertMaterial({ color: 0x15401f, emissive: 0x2ecc71, emissiveIntensity: 0 });
  for (const [x, z, ry] of [[-4.8, 44, 0], [4.8, 56, Math.PI]]) {
    const g = P.group(x, z, ry);
    cyl(0.08, 0.08, 3.2, 0x5d6d7e, 0, 1.6, 0, g, 8);
    box(0.5, 1.0, 0.32, 0x23324a, 0, 3.0, 0.1, g);
    ball(0.16, red, 0, 3.24, 0.24, g);
    ball(0.16, green, 0, 2.78, 0.24, g);
    solid(x, z, 0.3, 0.3, 3.4);
  }

  /* ---------- 버스 정류장 ---------- */
  {
    const x = -26;
    box(6, 2.4, 0.12, 0x9fc5d8, x, 1.3, 36.3);
    box(6.6, 0.15, 2.4, 0x2c3e50, x, 2.7, 37.3);
    for (const dx of [-3, 3]) cyl(0.07, 0.07, 2.7, 0x2c3e50, x + dx, 1.35, 38.3, undefined, 8);
    box(4, 0.12, 0.6, 0xb07a45, x, 0.5, 36.9);
    for (const dx of [-1.7, 1.7]) box(0.1, 0.5, 0.5, 0x555555, x + dx, 0.25, 36.9);
    cyl(0.06, 0.06, 2.8, 0x95a5a6, -21.5, 1.4, 43.4, undefined, 8);
    cyl(0.45, 0.45, 0.08, 0x2f6fc9, -21.5, 2.7, 43.4, undefined, 20).rotation.x = Math.PI / 2;
    box(0.5, 0.18, 0.1, 0xffffff, -21.5, 2.7, 43.46);
    solid(x, 36.4, 6.2, 0.5, 2.8);
    solid(x, 36.9, 4, 0.7, 1);
    solid(-21.5, 43.4, 0.3, 0.3);
  }

  /* ---------- 가로등과 가로수 ---------- */
  for (const x of [-38, -14, 14, 38]) P.streetLight(x, 43.7, 1);
  for (const x of [-40, -8.5, 8.5, 40]) P.streetLight(x, 56.3, -1);
  for (const x of [-42, -12, 12, 30, 44]) P.roundTree(x, 41.5, 0.8, 0x6cbf58);

  /* ---------- 가게 두 곳 ---------- */
  function shop(x, { name, wall, roof, stripe, sign }) {
    const z = 69, front = 64;
    box(16.2, 0.6, 10.2, 0x8d8d8d, x, 0.3, z);
    box(16, 6, 10, wall, x, 3, z);
    box(16.8, 0.5, 10.8, roof, x, 6.25, z);
    for (const dx of [-5, 5]) {
      box(5.2, 2.6, 0.12, FRAME, x + dx, 2.3, front - 0.02);
      box(4.8, 2.2, 0.14, GLASS, x + dx, 2.3, front - 0.03);
    }
    box(2.4, 3.2, 0.14, 0x7b5135, x, 1.6, front - 0.03);
    for (let i = 0; i < 8; i++) {                           // 줄무늬 차양
      box(2, 0.1, 1.8, i % 2 ? 0xffffff : stripe, x - 7 + i * 2, 3.75, front - 0.85).rotation.x = -0.3;
    }
    box(9, 1.3, 0.16, textMaterial((c, w, h) => {
      c.fillStyle = sign; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; c.font = 'bold 84px "Malgun Gothic", sans-serif';
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(name, w / 2, h / 2 + 4);
    }, 512, 148), x, 5.0, front - 0.1);
    // 가게 앞 판매대 (주인은 판매대 뒤에 선다)
    box(4.2, 1.0, 0.9, 0xb07a45, x, 0.5, 61.9);
    box(4.4, 0.08, 1.0, 0xd9b38c, x, 1.04, 61.9);
    solid(x, z, 16, 10, 9);
    solid(x, 61.9, 4.2, 0.9, 1.1);
  }
  shop(-20, { name: '✏️ 문구점', wall: 0xf5ead2, roof: 0x3f6e8c, stripe: 0x3b82c4, sign: '#2f6fc9' });
  shop(20, { name: '🍢 분식집', wall: 0xfff1e0, roof: 0xb03a2e, stripe: 0xe74c3c, sign: '#d64533' });

  // 판매대 위 물건들
  for (const [dx, c] of [[-1.4, 0xe74c3c], [-0.5, 0xf1c40f], [0.4, 0x3498db], [1.3, 0x2ecc71]]) box(0.5, 0.35, 0.4, c, -20 + dx, 1.26, 61.9);
  for (const dx of [-1.2, 0, 1.2]) {
    cyl(0.38, 0.32, 0.18, 0xffffff, 20 + dx, 1.17, 61.9, undefined, 16);
    cyl(0.3, 0.3, 0.06, 0xe74c3c, 20 + dx, 1.26, 61.9, undefined, 16);
  }
  // 분식집 바깥 탁자
  for (const x of [31, 35.5]) {
    cyl(0.7, 0.7, 0.08, 0xe74c3c, x, 0.76, 60, undefined, 20);
    cyl(0.07, 0.1, 0.74, 0x7f8c8d, x, 0.37, 60, undefined, 8);
    for (const dx of [-1.1, 1.1]) cyl(0.25, 0.22, 0.45, 0x3498db, x + dx, 0.22, 60, undefined, 12);
    solid(x, 60, 1.4, 1.4, 0.8);
  }
  // 문구점 옆 진열대
  box(3, 1.6, 0.8, 0xd5dbe1, -31, 0.8, 62.5);
  for (let i = 0; i < 6; i++) box(0.36, 0.42, 0.3, [0xe74c3c, 0xf1c40f, 0x9b59b6, 0x2ecc71, 0xe67e22, 0x3498db][i], -32.2 + i * 0.48, 1.82, 62.5);
  solid(-31, 62.5, 3, 0.8, 2);

  /* ---------- 놀이터 ---------- */
  flat(box(36, 0.08, 20, 0xead9a8, 0, 0.045, 87));
  const fence = { color: 0xe67e22, solid: true, h: 1 };
  P.fence(-18, 77, 18, 77, { ...fence, gap: [-3, 3] });
  P.fence(-18, 77, -18, 97, fence);
  P.fence(18, 77, 18, 97, fence);
  P.fence(-18, 97, 18, 97, fence);

  // 그네 (흔들림)
  for (const x of [-13, -5]) { cyl(0.1, 0.1, 3.2, 0x3498db, x, 1.6, 84, undefined, 10); solid(x, 84, 0.4, 0.4); }
  cyl(0.09, 0.09, 8.2, 0x3498db, -9, 3.2, 84, undefined, 10).rotation.z = Math.PI / 2;
  const swings = [-11, -7].map((x, i) => {
    const pivot = new THREE.Group(); pivot.position.set(x, 3.2, 84); scene.add(pivot);
    for (const dx of [-0.35, 0.35]) S.cyl(0.025, 0.025, 2.3, 0x95a5a6, dx, -1.15, 0, pivot, 6);
    S.box(0.9, 0.08, 0.42, i ? 0xf1c40f : 0xe74c3c, 0, -2.3, 0, pivot);
    return pivot;
  });

  // 시소 (오르내림)
  box(0.5, 0.7, 0.5, 0x7f8c8d, 9, 0.35, 81.5);
  const seesaw = new THREE.Group(); seesaw.position.set(9, 0.75, 81.5); scene.add(seesaw);
  S.box(5, 0.12, 0.45, 0x3498db, 0, 0, 0, seesaw);
  for (const dx of [-2.2, 2.2]) { S.box(0.45, 0.1, 0.45, 0xe74c3c, dx, 0.1, 0, seesaw); S.cyl(0.04, 0.04, 0.5, 0x555555, dx * 0.82, 0.3, 0, seesaw, 6); }
  solid(9, 81.5, 5, 0.6, 1);

  // 정글짐
  {
    const x0 = 8.3, z0 = 89.3, s = 3.4, cols = [0xe74c3c, 0xf1c40f, 0x3498db];
    for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) {
      if (i === 1 && j === 1) continue;
      cyl(0.06, 0.06, s, cols[(i + j) % 3], x0 + i * s / 2, s / 2, z0 + j * s / 2, undefined, 6);
    }
    for (const y of [1.15, 2.3, 3.4]) for (let k = 0; k <= 2; k++) {
      cyl(0.05, 0.05, s, cols[k % 3], x0 + s / 2, y, z0 + k * s / 2, undefined, 6).rotation.z = Math.PI / 2;
      cyl(0.05, 0.05, s, cols[(k + 1) % 3], x0 + k * s / 2, y, z0 + s / 2, undefined, 6).rotation.x = Math.PI / 2;
    }
    solid(x0 + s / 2, z0 + s / 2, s + 0.2, s + 0.2, 3.4);
  }

  // 모래밭과 모래성
  {
    const x = -9, z = 92;
    flat(box(5.6, 0.12, 4, 0xf3e2b3, x, 0.08, z));
    for (const [dx, dz, w, d] of [[0, -2.15, 6, 0.3], [0, 2.15, 6, 0.3], [-2.85, 0, 0.3, 4], [2.85, 0, 0.3, 4]]) box(w, 0.35, d, 0x8d6e63, x + dx, 0.18, z + dz);
    cyl(0.7, 0.8, 0.6, 0xd4b67a, x + 1.2, 0.4, z - 0.3, undefined, 12);
    for (const dx of [0.6, 1.8]) { cyl(0.25, 0.28, 0.6, 0xd4b67a, x + dx, 0.9, z - 0.3, undefined, 10); cone(0.3, 0.4, 0xc9a66b, x + dx, 1.4, z - 0.3, undefined, 10); }
    cyl(0.22, 0.17, 0.35, 0xe74c3c, x - 1.6, 0.3, z + 1, undefined, 12);
  }
  P.bench(15.6, 85, -Math.PI / 2);
  P.bench(-15.6, 79.5, Math.PI / 2);
  for (const [x, z] of [[-21, 79], [21, 79], [-21, 95], [21, 95]]) P.roundTree(x, z, 0.9);

  /* ---------- 집들 ---------- */
  const walls = [0xf3e2c7, 0xdfe8f1, 0xf6d5c9, 0xe2f0d9, 0xf5e9b8];
  const roofs = [0xb85c38, 0x5d6d7e, 0x8e4f3a, 0x3f6e8c, 0x6c8e3f];
  const house = (x, z, rot, i) => P.house(x, z, { rot, wall: walls[i % 5], roof: roofs[i % 5] });
  house(-39, 70, Math.PI / 2, 0); house(-39, 87, Math.PI / 2, 1);
  house(39, 70, -Math.PI / 2, 2); house(39, 87, -Math.PI / 2, 3);
  [-36, -26, 26, 36].forEach((x, i) => house(x, 103, Math.PI, i + 4));     // 놀이터 뒤 (멀리 보이는 집)
  [-56, 56].forEach((x, i) => house(x, 66, x < 0 ? Math.PI / 2 : -Math.PI / 2, i + 1));

  /* ---------- 매 프레임 ---------- */
  return {
    update(dt, t) {
      // 신호등: 초록 6초 (끝 1.5초 깜빡) → 빨강 4초
      const c = t % 10, isGreen = c < 6, blink = c > 4.5 && c < 6 && Math.floor(c * 4) % 2;
      green.emissiveIntensity = isGreen && !blink ? 1.4 : 0;
      red.emissiveIntensity = isGreen ? 0 : 1.4;
      swings.forEach((s, i) => { s.rotation.x = Math.sin(t * 1.8 + i * 1.7) * 0.35; });
      seesaw.rotation.z = Math.sin(t * 1.3) * 0.22;
    },
  };
}
