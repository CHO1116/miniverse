/**
 * 여러 장소에서 같이 쓰는 소품: 나무, 벤치, 울타리, 가로등, 집.
 * 모두 움직이지 않으니 S(합쳐질 그룹)에 만들고, 부딪힘은 colliders에 등록한다.
 *   const P = createProps({ S, colliders });  P.pine(10, 5);
 */
import * as THREE from 'three';

const TRUNK = 0x7a5233;
const lampMat = new THREE.MeshLambertMaterial({ color: 0xfff6d5, emissive: 0xfff0b0, emissiveIntensity: 0.6 });

export function createProps({ S, colliders }) {
  const { box, cyl, cone, ball } = S;
  const group = (x, z, rot = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; S.root.add(g); return g; };
  const sideways = rot => Math.abs(Math.sin(rot)) > 0.5;

  return {
    group,

    pine(x, z, s = 1) {
      cyl(0.25 * s, 0.35 * s, 1.6 * s, TRUNK, x, 0.8 * s, z);
      cone(1.8 * s, 2.6 * s, 0x3f8f4a, x, 2.6 * s, z);
      cone(1.4 * s, 2.2 * s, 0x4aa356, x, 3.8 * s, z);
      cone(0.9 * s, 1.8 * s, 0x58b864, x, 4.9 * s, z);
      colliders.solid(x, z, 0.9 * s, 0.9 * s);
      colliders.camSolid(x, z, 3.4 * s, 6 * s);
    },

    roundTree(x, z, s = 1, c = 0x5fae4e) {
      cyl(0.25 * s, 0.35 * s, 2.4 * s, TRUNK, x, 1.2 * s, z);
      ball(1.6 * s, c, x, 3.2 * s, z);
      ball(1.1 * s, c, x + 0.9 * s, 2.8 * s, z + 0.4 * s);
      ball(1.0 * s, c, x - 0.8 * s, 3.0 * s, z - 0.5 * s);
      colliders.solid(x, z, 0.9 * s, 0.9 * s);
      colliders.camSolid(x, z, 3.6 * s, 4.8 * s);
    },

    /** rot=0이면 등받이가 -z쪽, 앉는 사람은 +z를 본다 */
    bench(x, z, rot = 0) {
      const g = group(x, z, rot);
      box(2.4, 0.12, 0.6, 0xb07a45, 0, 0.55, 0, g);
      box(2.4, 0.5, 0.1, 0xb07a45, 0, 0.95, -0.28, g);
      for (const dx of [-1, 1]) box(0.1, 0.55, 0.5, 0x555555, dx * 1.05, 0.27, 0, g);
      const [w, d] = sideways(rot) ? [0.8, 2.6] : [2.6, 0.8];
      colliders.solid(x, z, w, d);
    },

    /**
     * 기둥과 가로대 두 줄짜리 울타리. 가로나 세로 직선만.
     * gap: [a, b] 이 구간(가로면 x, 세로면 z)은 비워 둔다 (문). solid: 사람이 못 지나가게.
     */
    fence(x0, z0, x1, z1, { gap = null, color = 0x2e7d5b, solid = false, h = 1.4 } = {}) {
      const horiz = Math.abs(z1 - z0) < 0.01;
      const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3));
      const along = (t) => horiz ? x0 + (x1 - x0) * t : z0 + (z1 - z0) * t;
      const inGap = v => gap && v > gap[0] && v < gap[1];
      for (let i = 0; i <= n; i++) {
        const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t;
        if (inGap(along(t))) continue;
        cyl(0.1, 0.1, h, color, x, h / 2, z, undefined, 8);
      }
      const a0 = horiz ? Math.min(x0, x1) : Math.min(z0, z1), a1 = horiz ? Math.max(x0, x1) : Math.max(z0, z1);
      const segs = gap ? [[a0, gap[0]], [gap[1], a1]] : [[a0, a1]];
      for (const [a, b] of segs) {
        if (b - a < 0.1) continue;
        const l = b - a, m = (a + b) / 2;
        for (const y of [h * 0.36, h * 0.82]) horiz ? box(l, 0.1, 0.08, color, m, y, z0) : box(0.08, 0.1, l, color, x0, y, m);
        if (solid) horiz ? colliders.solid(m, z0, l, 0.3, h) : colliders.solid(x0, m, 0.3, l, h);
      }
    },

    /** 가로등. dir은 등이 뻗는 방향 (+1: +z, -1: -z) */
    streetLight(x, z, dir = 1) {
      cyl(0.09, 0.12, 5, 0x5d6d7e, x, 2.5, z, undefined, 8);
      box(0.12, 0.12, 1.2, 0x5d6d7e, x, 4.95, z + dir * 0.55);
      box(0.5, 0.18, 0.5, 0x5d6d7e, x, 4.85, z + dir * 1.1);
      box(0.4, 0.06, 0.4, lampMat, x, 4.74, z + dir * 1.1);
      colliders.solid(x, z, 0.35, 0.35, 5);
    },

    /** 지붕이 뾰족한 집. 앞면(문)은 rot=0일 때 +z 쪽 */
    house(x, z, { w = 8, d = 7, h = 4.2, wall = 0xf3e2c7, roof = 0xb85c38, rot = 0 } = {}) {
      const g = group(x, z, rot);
      box(w, h, d, wall, 0, h / 2, 0, g);
      const r = cone(1, 2.6, roof, 0, h + 1.3, 0, g, 4);
      r.rotation.y = Math.PI / 4;
      r.scale.set(w * 0.78, 1, d * 0.78);
      box(1.3, 2.2, 0.1, 0x7b5135, 0, 1.1, d / 2 + 0.05, g);
      for (const sx of [-1, 1]) {
        box(1.5, 1.2, 0.1, 0xffffff, sx * w * 0.3, 2.3, d / 2 + 0.05, g);
        box(1.3, 1.0, 0.12, 0x86bde0, sx * w * 0.3, 2.3, d / 2 + 0.06, g);
      }
      box(0.7, 1.4, 0.7, 0x8d6e63, w * 0.25, h + 1.6, -d * 0.15, g);   // 굴뚝
      const [sw, sd] = sideways(rot) ? [d, w] : [w, d];
      colliders.solid(x, z, sw, sd, Math.max(8.5, h + 2.6));   // 8 이상이면 카메라도 막힘
    },
  };
}
