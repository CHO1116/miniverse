/**
 * 캐릭터 뒤쪽 위에서 늦게 따라오는 카메라.
 * mode = 'front'이면 캐릭터 앞에서 얼굴을 비춘다 (꾸미기 창).
 */
import * as THREE from 'three';

export class FollowCamera {
  mode = 'follow';
  portrait = innerHeight > innerWidth;
  #yaw = 0;
  #dist = 13;            // 사용자가 휠로 정한 거리
  #curDist = 13;         // 실제 거리 (모드가 바뀌면 부드럽게 변함)
  #pitch = 0.42;
  #curPitch = 0.42;
  #lookOffset = 0;            // 꾸미기 화면에서 드래그로 돌린 만큼
  #align = false;
  #y = 0;
  #lookCur = new THREE.Vector3();
  #lookTgt = new THREE.Vector3();
  #camPos = new THREE.Vector3();
  #probe = new THREE.Vector3();

  constructor(camera, target, colliders) {
    this.camera = camera;
    this.target = target;           // THREE.Object3D (플레이어 g)
    this.colliders = colliders;
  }

  /** 화면 드래그: 가로는 시점 돌리기, 세로는 내려다보는 각도 */
  look(dx, dy) {
    if (this.mode === 'front') { this.#lookOffset -= dx * 0.006; return; }
    this.#yaw -= dx * 0.006;
    this.#pitch = Math.max(0.12, Math.min(1.2, this.#pitch + dy * 0.004));
  }

  zoom(delta) { this.#dist = Math.max(5, Math.min(30, this.#dist + delta * 0.01)); }

  /** 캐릭터 바로 뒤로 빠르게 돌아간다 (미니게임 출발 등) */
  behind() { this.#align = true; }

  /**
   * @param {object} o
   * @param {boolean} o.dragging 화면을 드래그 중인가
   * @param {boolean} o.moving 캐릭터가 걷고 있는가
   * @param {number} o.spin 키보드로 시점 돌리기 (-1~1)
   */
  update(dt, { dragging = false, moving = false, spin = 0, snap = false } = {}) {
    const tg = this.target, p = tg.position;
    const front = this.mode === 'front';
    const k = (rate) => snap ? 1 : Math.min(1, dt * rate);
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

    if (front) {
      if (!dragging) this.#lookOffset *= 1 - Math.min(1, dt * 0.4);
      this.#yaw += wrap(tg.rotation.y + this.#lookOffset - this.#yaw) * k(4);
    } else {
      this.#lookOffset = 0;
      this.#yaw += spin * 2.2 * dt;
      // 시점은 캐릭터가 돈다고 같이 돌지 않는다. 다만 화면 안쪽으로 걸어갈 때는 천천히 뒤로 따라붙는다.
      const d = wrap(tg.rotation.y + Math.PI - this.#yaw);
      if (snap) this.#yaw += d;
      else if (this.#align) { this.#yaw += d * Math.min(1, dt * 5); if (Math.abs(d) < 0.02) this.#align = false; }
      else if (moving && !dragging && !spin && Math.abs(d) < 1.0) this.#yaw += d * Math.min(1, dt * 0.9);
    }

    this.#y += ((snap ? p.y : p.y * 0.45) - this.#y) * k(3);       // 점프 땐 살짝만 따라 오름
    const wantDist = front ? (this.portrait ? 7 : 5.2) : this.#dist * (this.portrait ? 1.25 : 1);
    this.#curDist += (wantDist - this.#curDist) * k(4);
    this.#curPitch += ((front ? 0.18 : this.#pitch) - this.#curPitch) * k(4);
    // 세로 화면 꾸미기 창은 아래쪽을 가리므로 캐릭터가 위쪽에 보이게 시선을 낮춘다
    const lookH = front ? (this.portrait ? -0.2 : 1.2) : (this.portrait ? 1.0 : 1.6);
    this.#lookTgt.set(p.x, this.#y + lookH, p.z);
    if (snap) this.#lookCur.copy(this.#lookTgt); else this.#lookCur.lerp(this.#lookTgt, k(5));

    const look = this.#lookCur, h = Math.sin(this.#curPitch) * this.#curDist, r = Math.cos(this.#curPitch) * this.#curDist;
    const cp = this.#camPos.set(look.x + Math.sin(this.#yaw) * r, look.y + h, look.z + Math.cos(this.#yaw) * r);
    // 건물 벽이나 나무 속으로 들어가지 않게 당겨 온다
    for (let i = 1; i <= 24; i++) {
      this.#probe.lerpVectors(look, cp, i / 24);
      if (this.colliders.camBlocked(this.#probe)) {
        // 벽 앞까지 당겨 오고, 당긴 만큼 위로 올려서 위에서 내려다보게 한다
        const f = Math.max(0.15, (i - 1) / 24);
        cp.lerpVectors(look, cp, f);
        cp.y += (1 - f) * 4;
        break;
      }
    }
    if (snap) this.camera.position.copy(cp); else this.camera.position.lerp(cp, k(3));
    this.camera.lookAt(look);
  }
}
