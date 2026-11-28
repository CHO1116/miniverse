/**
 * 이름 있는 사람들: 제자리에 서 있다가 가까이 오면 쳐다보고, 말을 걸 수 있다.
 * 머리 위 이름표와, 부탁이 있으면 ❗ 표시 (노랑: 새 부탁, 초록: 끝낼 수 있는 부탁).
 */
import * as THREE from 'three';
import { makePerson, animatePerson, turnToward, setHat } from '../core/person.js';
import { labelSprite } from '../core/shapes.js';

const MARK = {
  offer: new THREE.MeshBasicMaterial({ color: 0xffc928 }),
  ready: new THREE.MeshBasicMaterial({ color: 0x2ecc71 }),
};
const FAR = 70;          // 이보다 멀면 그리지도, 움직이지도 않는다

export function createPeople({ S, scene, colliders, defs, player, interact, onTalk, canTalk }) {
  const all = new Map();

  for (const def of defs) {
    const look = def.look;
    const p = makePerson(S, scene, { shirt: look.shirt, pants: look.pants, hair: look.hair, scale: look.scale ?? 1 });
    if (look.hat) setHat(p, ...look.hat);
    const [x, z] = def.pos;
    p.g.position.set(x, 0, z);
    p.g.rotation.y = def.ry ?? 0;

    const label = labelSprite(def.name);
    label.position.set(0, 2.95, 0);
    p.g.add(label);

    const marker = new THREE.Group();
    marker.position.set(0, 3.6, 0);
    S.box(0.14, 0.42, 0.14, MARK.offer, 0, 0.12, 0, marker).castShadow = false;
    S.ball(0.09, MARK.offer, 0, -0.22, 0, marker).castShadow = false;
    marker.visible = false;
    p.g.add(marker);

    colliders.solid(x, z, 0.8, 0.8, 2);
    interact.add({ pos: p.g.position, r: 2.6, label: `💬 ${def.name}`, action: () => onTalk(def.id), when: canTalk });
    all.set(def.id, { def, p, marker });
  }

  return {
    get: id => all.get(id),
    nameOf: id => all.get(id)?.def.name ?? '',

    /** kind: 'offer' | 'ready' | null */
    setMarker(id, kind) {
      const m = all.get(id)?.marker;
      if (!m) return;
      m.visible = !!kind;
      if (kind) for (const c of m.children) c.material = MARK[kind];
    },

    update(dt, t) {
      const pp = player.position;
      for (const { def, p, marker } of all.values()) {
        const dx = pp.x - p.g.position.x, dz = pp.z - p.g.position.z, d = Math.hypot(dx, dz);
        p.g.visible = d < FAR;
        if (!p.g.visible) continue;
        // 가까이 오면 쳐다보고, 멀어지면 원래 방향으로
        if (d < 5) turnToward(p, dx, dz, dt * 0.5);
        else turnToward(p, Math.sin(def.ry ?? 0), Math.cos(def.ry ?? 0), dt * 0.3);
        animatePerson(p, dt, false, 0);
        p.body.position.y = Math.sin(t * 2 + p.phase) * 0.015;
        if (marker.visible) { marker.position.y = 3.6 + Math.sin(t * 3) * 0.08; marker.rotation.y += dt * 2; }
      }
    },
  };
}
