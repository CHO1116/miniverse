/**
 * 플레이어 캐릭터 조작: 걷기·달리기·점프·탭으로 이동.
 * snapshot()은 온라인 모드에서 다른 사람에게 보낼 내 상태다.
 */
import * as THREE from 'three';
import { makePerson, animatePerson, airPose, turnToward, applyOutfit } from './person.js';
import { glowMat } from './shapes.js';
import { sfx } from './audio.js';

const GRAVITY = 24, JUMP_V = 8.5, TURN_RATE = 2.6;
const WALK = 5, RUN = 9, RADIUS = 0.45;

export class Player {
  /** 다른 시스템이 잠시 조작을 막을 때 (카운트다운, 꾸미기 창) */
  frozen = false;
  vy = 0;
  grounded = true;
  moving = false;
  curSpeed = 0;
  #target = null;
  #ray = new THREE.Raycaster();
  #ndc = new THREE.Vector2();
  #floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  constructor({ S, scene, camera, colliders, input, outfit, spawn }) {
    this.camera = camera;
    this.colliders = colliders;
    this.input = input;
    this.person = makePerson(S, scene, { shirt: 0xe4573d, pants: 0x2c3e66 });
    applyOutfit(this.person, outfit);
    this.g = this.person.g;
    this.g.position.set(spawn.x, 0, spawn.z);
    this.g.rotation.y = spawn.ry ?? 0;

    // 탭한 곳 표시
    this.marker = S.cyl(0.5, 0.5, 0.04, glowMat(0xffffff, 0.7), 0, 0.13, 0, scene, 24);
    this.marker.castShadow = this.marker.receiveShadow = false;
    this.marker.visible = false;

    input.on('tap', (x, y) => this.#tapTo(x, y));
  }

  get position() { return this.g.position; }

  setOutfit(outfit) { applyOutfit(this.person, outfit); }

  /** 순간 이동 (미니게임 출발선 등) */
  teleport(x, z, ry) {
    this.g.position.set(x, 0, z);
    if (ry !== undefined) this.g.rotation.y = ry;
    this.#clearTarget();
  }

  snapshot() {
    const p = this.g.position;
    return { x: p.x, y: p.y, z: p.z, ry: this.g.rotation.y, speed: this.curSpeed, grounded: this.grounded };
  }

  #clearTarget() { this.#target = null; this.marker.visible = false; }

  #tapTo(cx, cy) {
    if (this.frozen) return;
    this.#ndc.set(cx / innerWidth * 2 - 1, -(cy / innerHeight) * 2 + 1);
    this.#ray.setFromCamera(this.#ndc, this.camera);
    const hit = new THREE.Vector3();
    if (!this.#ray.ray.intersectPlane(this.#floor, hit)) return;
    this.colliders.resolve(hit, 0.4);
    this.#target = hit;
    this.marker.position.set(hit.x, 0.13, hit.z);
    this.marker.visible = true;
  }

  update(dt, t) {
    const p = this.g.position;
    const { fwd, turn, run } = this.frozen ? { fwd: 0, turn: 0, run: false } : this.input.axes();
    const jump = this.input.takeJump() && !this.frozen;
    if (this.frozen) this.#clearTarget();
    const speed = run ? RUN : WALK;

    // 점프와 중력
    if (jump && this.grounded) { this.vy = JUMP_V; this.grounded = false; sfx.jump(); }
    if (!this.grounded) {
      this.vy -= GRAVITY * dt;
      p.y += this.vy * dt;
      if (p.y <= 0) { p.y = 0; this.vy = 0; this.grounded = true; sfx.land(); }
    }

    let moving = false, curSpeed = 0;
    const bx = p.x, bz = p.z;
    if (fwd || turn) {
      this.#clearTarget();
      this.g.rotation.y += turn * TURN_RATE * dt;
      if (fwd) {
        const ry = this.g.rotation.y;
        curSpeed = speed * Math.abs(fwd) * (fwd < 0 ? 0.55 : 1);
        p.x += Math.sin(ry) * Math.sign(fwd) * curSpeed * dt;
        p.z += Math.cos(ry) * Math.sign(fwd) * curSpeed * dt;
        moving = true;
      }
    } else if (this.#target) {
      let dx = this.#target.x - p.x, dz = this.#target.z - p.z;
      const len = Math.hypot(dx, dz);
      if (len < 0.3) this.#clearTarget();
      else {
        dx /= len; dz /= len;
        curSpeed = speed;
        p.x += dx * speed * dt; p.z += dz * speed * dt;
        turnToward(this.person, dx, dz, dt);
        moving = true;
      }
    }
    if (moving) {
      this.colliders.resolve(p, RADIUS);
      // 벽에 막혀 제자리걸음이면 탭 이동을 멈춘다
      if (this.#target && Math.hypot(p.x - bx, p.z - bz) < speed * dt * 0.2) this.#clearTarget();
    }
    this.moving = moving;
    this.curSpeed = curSpeed;

    const before = Math.floor(this.person.phase / Math.PI);
    animatePerson(this.person, dt, moving && this.grounded, curSpeed);
    if (!this.grounded) airPose(this.person);
    if (moving && this.grounded && Math.floor(this.person.phase / Math.PI) !== before) sfx.step(run);

    if (this.marker.visible) this.marker.scale.setScalar(0.8 + Math.sin(t * 6) * 0.2);
  }
}
