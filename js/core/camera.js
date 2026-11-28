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
  #lookOffset = 0;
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

  look(dx, dy) {
    this.#lookOffset -= dx * 0.006;
    if (this.mode === 'follow') this.#pitch = Math.max(0.12, Math.min(1.2, this.#pitch + dy * 0.004));
  }

  zoom(delta) { this.#dist = Math.max(5, Math.min(30, this.#dist + delta * 0.01)); }

  update(dt, { dragging = false, snap = false } = {}) {
    const tg = this.target, p = tg.position;
    const front = this.mode === 'front';
    const k = (rate) => snap ? 1 : Math.min(1, dt * rate);

    if (!dragging) this.#lookOffset *= 1 - Math.min(1, dt * (front ? 0.4 : 1.2));
    const want = tg.rotation.y + (front ? 0 : Math.PI) + this.#lookOffset;
    let d = want - this.#yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    this.#yaw += d * k(front ? 4 : 1.8);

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
      if (this.colliders.camBlocked(this.#probe)) { cp.lerpVectors(look, cp, Math.max(0.15, (i - 1) / 24)); break; }
    }
    if (snap) this.camera.position.copy(cp); else this.camera.position.lerp(cp, k(3));
    this.camera.lookAt(look);
  }
}
