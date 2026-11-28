/**
 * 모을 수 있는 물건 모양. 각 함수는 그룹 g 안에, 가운데가 (0,0,0)이 되게 만든다.
 * 새 장소에서 새 물건이 필요하면 여기에 함수를 하나 더 넣는다.
 */
import { Group } from 'three';

const GOLD = 0xf1c40f;

export const ITEM_MODELS = {
  key(S, g) {
    const ring = S.cyl(0.16, 0.16, 0.06, GOLD, -0.22, 0, 0, g, 20); ring.rotation.x = Math.PI / 2;
    S.cyl(0.07, 0.07, 0.08, 0x8a6d0b, -0.22, 0, 0, g, 12).rotation.x = Math.PI / 2;
    S.box(0.44, 0.07, 0.06, GOLD, 0.08, 0, 0, g);
    S.box(0.06, 0.12, 0.06, GOLD, 0.22, -0.08, 0, g);
    S.box(0.06, 0.09, 0.06, GOLD, 0.12, -0.07, 0, g);
  },
  pencil(S, g) {
    const p = new Group(); p.rotation.z = 0.9; g.add(p);
    S.cyl(0.06, 0.06, 0.36, 0xf4b400, 0, 0, 0, p, 6);
    S.cone(0.06, 0.12, 0xe8c99a, 0, 0.24, 0, p, 6);
    S.cone(0.022, 0.045, 0x333333, 0, 0.29, 0, p, 6);
    S.cyl(0.062, 0.062, 0.05, 0xbdc3c7, 0, -0.2, 0, p, 6);
    S.cyl(0.06, 0.06, 0.07, 0xf48fb1, 0, -0.26, 0, p, 6);
  },
  badge(S, g) {
    S.box(0.5, 0.32, 0.04, 0xffffff, 0, 0, 0, g);
    S.box(0.52, 0.1, 0.05, 0x2f6fc9, 0, 0.12, 0, g);
    S.box(0.3, 0.04, 0.05, 0x555555, 0, -0.03, 0, g);
    S.box(0.22, 0.04, 0.05, 0x999999, 0, -0.1, 0, g);
  },
  lunchbox(S, g) {
    S.box(0.6, 0.24, 0.4, 0xe74c3c, 0, -0.03, 0, g);
    S.box(0.62, 0.07, 0.42, 0xff8a80, 0, 0.12, 0, g);
    S.box(0.66, 0.04, 0.08, 0xffffff, 0, 0.0, 0, g);
    S.box(0.2, 0.05, 0.05, 0x8d6e63, 0, 0.18, 0, g);
  },
  star(S, g) {
    S.ball(0.14, GOLD, 0, 0, 0, g).scale.set(1, 1, 0.45);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      const arm = S.cone(0.09, 0.26, GOLD, Math.sin(a) * 0.19, Math.cos(a) * 0.19, 0, g, 4);
      arm.rotation.z = -a;
      arm.scale.z = 0.45;
    }
  },
  hairpin(S, g) {
    S.box(0.5, 0.05, 0.08, 0xbdc3c7, 0, -0.08, 0, g);
    for (const sx of [-1, 1]) {
      const l = S.cone(0.12, 0.24, 0xf06292, sx * 0.13, 0.05, 0, g, 6); l.rotation.z = sx * Math.PI / 2;
    }
    S.ball(0.07, 0xf06292, 0, 0.05, 0, g);
  },
  /** 앉아 있는 고양이 (부탁: 할머니의 고양이) */
  cat(S, g) {
    const C = 0xf0a54a, W = 0xffffff;
    S.ball(0.3, C, 0, -0.05, 0, g).scale.set(1, 1.15, 1.3);
    S.ball(0.18, W, 0, -0.02, 0.28, g).scale.set(1, 1.2, 0.6);
    S.ball(0.22, C, 0, 0.36, 0.18, g);
    for (const sx of [-1, 1]) {
      S.cone(0.08, 0.16, C, sx * 0.12, 0.58, 0.16, g, 4);
      S.ball(0.03, 0x1a1a1a, sx * 0.08, 0.4, 0.38, g);
      S.ball(0.07, W, sx * 0.12, -0.3, 0.3, g);
    }
    S.ball(0.03, 0xf48fb1, 0, 0.34, 0.4, g);
    const tail = S.cyl(0.045, 0.06, 0.5, C, 0, -0.1, -0.42, g, 8); tail.rotation.x = -0.9;
  },
};
