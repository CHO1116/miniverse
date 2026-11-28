/**
 * 바닥 평면 기준 사각형 충돌.
 *  - solid: 사람과 공이 통과하지 못하는 영역 (h는 높이, 카메라 판정에도 쓰임)
 *  - camSolid: 카메라만 막는 덩어리 (나무 잎 등)
 *  - bounds: 걸어 다닐 수 있는 영역. 사각형 하나 또는 여러 개(합친 모양)
 */
export class Colliders {
  constructor(bounds) {
    this.areas = Array.isArray(bounds) ? bounds : [bounds];
    this.solids = [];
    this.camSolids = [];
  }

  solid(x, z, w, d, h = 3) {
    this.solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h });
  }

  camSolid(x, z, w, h) {
    this.camSolids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - w / 2, z1: z + w / 2, h });
  }

  /** pos(x, z)를 반지름 r의 원으로 보고 막힌 곳 밖으로 밀어낸다. 고쳐진 축을 돌려준다. */
  resolve(pos, r) {
    const ox = pos.x, oz = pos.z;
    for (const s of this.solids) {
      if (pos.x > s.x0 - r && pos.x < s.x1 + r && pos.z > s.z0 - r && pos.z < s.z1 + r) {
        const dl = pos.x - (s.x0 - r), dr = (s.x1 + r) - pos.x;
        const dt = pos.z - (s.z0 - r), db = (s.z1 + r) - pos.z;
        const m = Math.min(dl, dr, dt, db);
        if (m === dl) pos.x = s.x0 - r;
        else if (m === dr) pos.x = s.x1 + r;
        else if (m === dt) pos.z = s.z0 - r;
        else pos.z = s.z1 + r;
      }
    }
    this.#keepInside(pos);
    return { x: pos.x !== ox, z: pos.z !== oz };
  }

  /** 어느 영역에도 없으면 가장 가까운 영역 안으로 옮긴다 */
  #keepInside(pos) {
    let best = null, bestD = Infinity;
    for (const a of this.areas) {
      const x = Math.max(a.x0, Math.min(a.x1, pos.x)), z = Math.max(a.z0, Math.min(a.z1, pos.z));
      const d = (x - pos.x) ** 2 + (z - pos.z) ** 2;
      if (d === 0) return;
      if (d < bestD) { bestD = d; best = { x, z }; }
    }
    pos.x = best.x; pos.z = best.z;
  }

  /** 카메라가 v 위치에 있으면 벽이나 나무 속인가 */
  camBlocked(v) {
    for (const s of this.solids) {
      if (s.h >= 8 && v.y < s.h + 0.6 && v.x > s.x0 - 0.6 && v.x < s.x1 + 0.6 && v.z > s.z0 - 0.6 && v.z < s.z1 + 0.6) return true;
    }
    for (const s of this.camSolids) {
      if (v.y < s.h && v.x > s.x0 && v.x < s.x1 && v.z > s.z0 && v.z < s.z1) return true;
    }
    return false;
  }
}
