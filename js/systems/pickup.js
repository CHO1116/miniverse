/**
 * 떠서 빙글 도는 주울 수 있는 물건 하나.
 * 숨은 물건 찾기와 부탁(잃어버린 물건 찾기)이 함께 쓴다.
 *  - 가까이 가면 반짝임이 커지고 작은 소리가 난다.
 *  - 닿으면 onPick을 부르고, 떠오르며 사라진다.
 */
import * as THREE from 'three';
import { ITEM_MODELS } from '../models/items.js';
import { glowMat } from '../core/shapes.js';
import { sfx } from '../core/audio.js';

const PICK_R = 1.1;        // 가로 거리
const PICK_UP = 1.0;       // 물건 높이 - (발 높이 + 1) 가 이보다 작아야 함 → 높은 물건은 점프
const GLOW_R = 9;
const NOTICE_R = 6;

export class Pickup {
  done = false;
  #pick = -1;
  #noticed = false;
  #phase = Math.random() * 6;

  constructor({ S, scene, model, pos, glow = 0xfff1a8, onPick }) {
    this.scene = scene;
    this.onPick = onPick;
    const [x, y, z] = pos;
    this.base = y;
    this.g = new THREE.Group();
    this.g.position.set(x, y, z);
    this.model = new THREE.Group();
    (ITEM_MODELS[model] || ITEM_MODELS.star)(S, this.model);
    this.model.traverse(o => { if (o.isMesh) o.receiveShadow = false; });
    this.halo = S.ball(0.6, glowMat(glow, 0.2), 0, 0, 0, this.g, 16, 12);
    this.halo.castShadow = this.halo.receiveShadow = false;
    this.g.add(this.model);
    scene.add(this.g);
  }

  /** 주워서 사라지는 중인가 */
  get picking() { return this.#pick >= 0; }

  /** 줍지 않고 치운다 */
  remove() { this.scene.remove(this.g); this.done = true; }

  update(dt, t, pp) {
    if (this.done) return;
    const g = this.g;
    if (this.#pick >= 0) {                     // 주운 뒤: 떠오르며 작아진다
      this.#pick += dt * 2.2;
      const k = Math.min(1, this.#pick);
      g.position.y = this.base + k * 1.6;
      g.scale.setScalar(Math.max(0.001, 1 - k * k));
      this.model.rotation.y += dt * 14;
      if (k >= 1) this.remove();
      return;
    }
    // 멀리 있으면 계산을 줄인다
    const dx = pp.x - g.position.x, dz = pp.z - g.position.z;
    const d = Math.hypot(dx, dz);
    g.visible = d < 80;
    if (!g.visible) return;
    this.model.rotation.y += dt * 1.6;
    g.position.y = this.base + Math.sin(t * 2.2 + this.#phase) * 0.1;
    const near = Math.max(0, 1 - d / GLOW_R);
    this.halo.material.opacity = 0.12 + near * 0.45 + Math.sin(t * 5 + this.#phase) * 0.06 * (0.3 + near);
    this.halo.scale.setScalar(0.85 + near * 0.5 + Math.sin(t * 3 + this.#phase) * 0.06);
    if (d < NOTICE_R && !this.#noticed) { this.#noticed = true; sfx.sparkle(); }
    else if (d > NOTICE_R * 1.6) this.#noticed = false;

    if (d < PICK_R && g.position.y - (pp.y + 1) < PICK_UP) {
      this.#pick = 0;
      this.onPick?.();
    }
  }
}
