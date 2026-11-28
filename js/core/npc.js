/** 정해진 영역을 이리저리 걸어 다니는 사람들 */
import { makePerson, animatePerson, turnToward } from './person.js';

const SHIRTS = [0x3b82c4, 0x41a85f, 0xf0a030, 0x9b59b6, 0xffffff, 0x1abc9c, 0xf06292, 0x34495e];
const HAIRS = [0x2b1d14, 0x1a1a1a, 0x4a2f1b, 0x2b1d14];
const BAGS = [null, 0xe74c3c, 0x3498db, 0xf1c40f];
const SPEED = 2.2, GAP = 0.9;
const FAR = 70;     // 플레이어와 이보다 멀면 그리지도, 움직이지도 않는다 (안개 속이라 보이지 않음)

export function createCrowd({ S, scene, colliders, area, player }) {
  const { count = 8, x0, x1, z0, z1, scale = [0.9, 1.05] } = area;
  const randSpot = (v = {}) => { v.x = x0 + Math.random() * (x1 - x0); v.z = z0 + Math.random() * (z1 - z0); return v; };
  const npcs = [];
  for (let i = 0; i < count; i++) {
    const p = makePerson(S, scene, {
      shirt: SHIRTS[i % SHIRTS.length], pants: i % 2 ? 0x2c3e66 : 0x4b4b4b,
      hair: HAIRS[i % HAIRS.length], bag: BAGS[i % BAGS.length], scale: scale[0] + Math.random() * (scale[1] - scale[0]),
    });
    const s = randSpot();
    p.g.position.set(s.x, 0, s.z);
    p.target = randSpot(); p.wait = Math.random() * 3; p.stuck = 0;
    npcs.push(p);
  }
  const bodies = () => [player.person, ...npcs];

  return {
    npcs,
    update(dt) {
      const all = bodies();
      const pp = player.position;
      for (const n of npcs) {
        const p = n.g.position;
        n.g.visible = Math.abs(p.x - pp.x) < FAR && Math.abs(p.z - pp.z) < FAR;
        if (!n.g.visible) continue;
        if (n.wait > 0) { n.wait -= dt; animatePerson(n, dt, false, 0); continue; }
        let dx = n.target.x - p.x, dz = n.target.z - p.z;
        const d = Math.hypot(dx, dz);
        if (d < 0.5 || n.stuck > 1.5) { randSpot(n.target); n.wait = 1 + Math.random() * 4; n.stuck = 0; continue; }
        dx /= d; dz /= d;
        const ox = p.x, oz = p.z;
        p.x += dx * SPEED * dt; p.z += dz * SPEED * dt;
        for (const o of all) {                    // 다른 사람과 겹치지 않게
          if (o === n) continue;
          const q = o.g.position, ex = p.x - q.x, ez = p.z - q.z, e = Math.hypot(ex, ez);
          if (e < GAP && e > 1e-4) { p.x = q.x + ex / e * GAP; p.z = q.z + ez / e * GAP; }
        }
        colliders.resolve(p, 0.45);
        n.stuck = Math.hypot(p.x - ox, p.z - oz) < SPEED * dt * 0.3 ? n.stuck + dt : 0;
        turnToward(n, dx, dz, dt);
        animatePerson(n, dt, true, SPEED);
      }
    },
  };
}
