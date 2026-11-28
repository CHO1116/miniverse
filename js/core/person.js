/**
 * 도형으로 만든 사람과 걷기 동작, 옷 갈아입기.
 * 플레이어와 돌아다니는 학생이 같이 쓴다. 온라인 모드의 다른 사람 캐릭터도 이걸 쓰면 된다.
 */
import { Group } from 'three';
import { mat } from './shapes.js';
import { outfitItem } from '../data/outfits.js';

export function makePerson(S, parent, { shirt, pants, skin = 0xf3cfaa, hair = 0x2b1d14, bag = null, scale = 1 }) {
  const g = new Group();
  g.scale.setScalar(scale);
  const body = new Group();
  g.add(body);
  parent.add(g);

  const shirtParts = [];
  const legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const hip = new Group(); hip.position.set(sx * 0.17, 0.9, 0); body.add(hip);
    S.box(0.24, 0.82, 0.26, pants, 0, -0.42, 0, hip);
    S.box(0.26, 0.14, 0.38, 0x2a2a2a, 0, -0.84, 0.06, hip);
    legs.push(hip);
    const sh = new Group(); sh.position.set(sx * 0.46, 1.62, 0); body.add(sh);
    shirtParts.push(S.cyl(0.09, 0.08, 0.66, shirt, 0, -0.33, 0, sh, 10));
    S.ball(0.1, skin, 0, -0.7, 0, sh);
    arms.push(sh);
  }
  shirtParts.push(S.cyl(0.31, 0.36, 0.82, shirt, 0, 1.3, 0, body));
  const shoulders = S.ball(0.2, shirt, 0, 1.7, 0, body);
  shoulders.scale.set(1.6, 0.6, 1.1);
  shirtParts.push(shoulders);
  S.cyl(0.08, 0.08, 0.15, skin, 0, 1.78, 0, body, 8);
  const head = S.ball(0.28, skin, 0, 2.06, 0, body);
  S.ball(0.3, hair, 0, 2.15, -0.04, body).scale.set(1, 0.8, 1);
  for (const sx of [-1, 1]) S.ball(0.035, 0x1a1a1a, sx * 0.1, 2.08, 0.26, body).castShadow = false;

  const bagGroup = new Group(); body.add(bagGroup);
  const hatGroup = new Group(); body.add(hatGroup);
  const p = { g, body, legs, arms, head, shirtParts, bagGroup, hatGroup, S, phase: Math.random() * 6, speed: 0 };
  setBag(p, bag);
  return p;
}

/* ---------- 걷기 동작 ---------- */
export function animatePerson(p, dt, moving, speed) {
  p.speed += ((moving ? speed : 0) - p.speed) * Math.min(1, dt * 10);
  const amt = Math.min(1, p.speed / 5);
  p.phase += dt * p.speed * 1.9;
  const s = Math.sin(p.phase) * 0.7 * amt;
  p.legs[0].rotation.x = s; p.legs[1].rotation.x = -s;
  p.arms[0].rotation.x = -s * 0.9; p.arms[1].rotation.x = s * 0.9;
  p.arms[1].rotation.z = 0;
  p.body.position.y = Math.abs(Math.cos(p.phase)) * 0.07 * amt;
}

export function airPose(p) {
  p.legs[0].rotation.x = 0.6; p.legs[1].rotation.x = -0.35;
  p.arms[0].rotation.x = -2.4; p.arms[1].rotation.x = -2.4;
}

/** 손 흔들기 (꾸미기 화면 등) */
export function wavePose(p, t) {
  p.arms[1].rotation.x = -2.6;
  p.arms[1].rotation.z = Math.sin(t * 8) * 0.35;
}

export function turnToward(p, dx, dz, dt) {
  let d = Math.atan2(dx, dz) - p.g.rotation.y;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  p.g.rotation.y += d * Math.min(1, dt * 10);
}

/* ---------- 옷 갈아입기 ---------- */
export function setBag(p, color) {
  p.bagGroup.clear();
  if (color == null) return;
  p.S.box(0.5, 0.6, 0.24, color, 0, 1.35, -0.42, p.bagGroup);
  p.S.box(0.4, 0.2, 0.06, color, 0, 1.15, -0.55, p.bagGroup);
}

/** 모자 모양. 머리 중심 높이는 2.06, 머리카락 꼭대기는 약 2.39. */
const HATS = {
  none() {},
  cap(S, g, c) {
    S.ball(0.315, c, 0, 2.25, 0, g).scale.set(1, 0.62, 1);
    S.box(0.36, 0.035, 0.28, c, 0, 2.21, 0.3, g);
    S.ball(0.04, 0xffffff, 0, 2.44, 0, g);
  },
  ribbon(S, g, c) {
    S.cyl(0.31, 0.31, 0.07, c, 0, 2.2, -0.02, g, 20);
    const l = S.cone(0.08, 0.18, c, -0.12, 2.42, 0.02, g, 8); l.rotation.z = -Math.PI / 2;
    const r = S.cone(0.08, 0.18, c, 0.12, 2.42, 0.02, g, 8); r.rotation.z = Math.PI / 2;
    S.ball(0.05, c, 0, 2.42, 0.02, g);
  },
  beanie(S, g, c) {
    S.ball(0.32, c, 0, 2.24, -0.02, g).scale.set(1, 0.75, 1);
    S.cyl(0.33, 0.33, 0.08, 0xffffff, 0, 2.17, -0.02, g, 20);
    S.ball(0.08, 0xffffff, 0, 2.5, -0.02, g);
  },
  gradcap(S, g, c) {
    S.cyl(0.29, 0.3, 0.14, c, 0, 2.33, -0.02, g, 20);
    S.box(0.72, 0.04, 0.72, c, 0, 2.42, -0.02, g);
    S.cyl(0.015, 0.015, 0.25, 0xf1c40f, 0.32, 2.31, 0.3, g, 6);
    S.ball(0.045, 0xf1c40f, 0.32, 2.17, 0.3, g);
  },
  crown(S, g, c) {
    S.cyl(0.23, 0.21, 0.16, c, 0, 2.42, -0.02, g, 20);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      S.cone(0.055, 0.14, c, Math.sin(a) * 0.19, 2.57, Math.cos(a) * 0.19 - 0.02, g, 6);
    }
    S.ball(0.045, 0xe74c3c, 0, 2.42, 0.2, g);
  },
  strawhat(S, g, c) {
    S.cyl(0.56, 0.56, 0.035, c, 0, 2.27, -0.02, g, 24);
    S.cyl(0.27, 0.3, 0.2, c, 0, 2.38, -0.02, g, 20);
    S.cyl(0.305, 0.305, 0.06, 0xe74c3c, 0, 2.31, -0.02, g, 20);
  },
  headphones(S, g, c) {
    S.box(0.07, 0.07, 0.07, c, 0, 2.43, 0, g);
    for (const sx of [-1, 1]) {
      const band = S.box(0.06, 0.26, 0.07, c, sx * 0.21, 2.34, 0, g); band.rotation.z = sx * 0.75;
      S.box(0.06, 0.06, 0.07, c, sx * 0.1, 2.42, 0, g);
      const cup = S.cyl(0.11, 0.11, 0.08, 0x23324a, sx * 0.31, 2.1, 0, g, 16); cup.rotation.z = Math.PI / 2;
      S.cyl(0.08, 0.08, 0.04, c, sx * 0.36, 2.1, 0, g, 16).rotation.z = Math.PI / 2;
    }
  },
  catears(S, g, c) {
    for (const sx of [-1, 1]) {
      const ear = S.cone(0.1, 0.2, c, sx * 0.17, 2.42, -0.02, g, 4); ear.rotation.z = -sx * 0.25;
      const inner = S.cone(0.05, 0.12, 0xf8bbd0, sx * 0.165, 2.41, 0.03, g, 4); inner.rotation.z = -sx * 0.25;
    }
  },
};

export function setHat(p, id, color) {
  p.hatGroup.clear();
  (HATS[id] || HATS.none)(p.S, p.hatGroup, color);
}

/** 저장된 옷차림 { shirt, hat, bag }을 입힌다 */
export function applyOutfit(p, outfit) {
  const shirt = outfitItem('shirt', outfit.shirt);
  for (const m of p.shirtParts) m.material = mat(shirt.color);
  const hat = outfitItem('hat', outfit.hat);
  setHat(p, hat.id, hat.color);
  const bag = outfitItem('bag', outfit.bag);
  setBag(p, bag.id === 'none' ? null : bag.color);
}
