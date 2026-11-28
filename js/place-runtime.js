/**
 * 장소 하나를 띄우는 공통 순서.
 * 장소 폴더의 main.js는 이 함수에 "장소 데이터 + 세상 만들기 + 배경음"만 넘기면 된다.
 *
 *   startPlace({ place, buildWorld, ambient })
 *
 * buildWorld({ S, scene, colliders }) 는 움직이지 않는 것을 S(합쳐질 그룹)에,
 * 움직이는 것을 scene에 만들고 { update(dt, t, ctx) } 를 돌려준다.
 */
import * as THREE from 'three';
import { createEngine } from './core/engine.js';
import { createShapes, bakeStatic } from './core/shapes.js';
import { Colliders } from './core/collision.js';
import { createInput } from './core/input.js';
import { audio } from './core/audio.js';
import { store } from './core/store.js';
import { Player } from './core/player.js';
import { FollowCamera } from './core/camera.js';
import { createCrowd } from './core/npc.js';
import { createHud } from './ui/hud.js';
import { createCollectibles } from './systems/collectibles.js';
import { createRace } from './systems/race.js';
import { createWardrobe } from './systems/wardrobe.js';

const HINT = 'WASD·방향키로 걷기 · Shift 달리기 · Space 점프 · 드래그나 Q E로 시점 돌리기';
const TOUCH_HINT = '조이스틱을 민 쪽으로 걷기 · 화면을 끌어 시점 돌리기';

export function startPlace({ place, buildWorld, ambient, groundColor }) {
  document.title = `${place.name} · miniverse`;
  const engine = createEngine({ sky: place.sky, ground: groundColor });
  const { scene, camera, renderer } = engine;

  // 움직이지 않는 것은 여기 모았다가 마지막에 한꺼번에 합친다
  const staticRoot = new THREE.Group();
  scene.add(staticRoot);
  const S = createShapes(staticRoot);
  const colliders = new Colliders(place.bounds);

  const world = buildWorld({ S, scene, colliders }) || {};

  const hud = createHud({ title: place.name, hint: HINT, touchHint: TOUCH_HINT });
  const input = createInput(renderer.domElement);
  if (input.touchMode) hud.useTouchHint();
  input.on('touchmode', () => hud.useTouchHint());
  input.on('gesture', () => audio.start());
  if (ambient) audio.onAmbient(ambient);

  const dyn = createShapes(scene);       // 움직이는 것용
  const player = new Player({ S: dyn, scene, camera, colliders, input, outfit: store.get().outfit, spawn: place.spawn });
  const cam = new FollowCamera(camera, player.g, colliders);
  input.on('look', (dx, dy) => cam.look(dx, dy));
  input.on('zoom', d => cam.zoom(d));
  engine.onResize(portrait => { cam.portrait = portrait; });

  const crowd = place.crowd ? createCrowd({ S: dyn, scene, colliders, area: place.crowd, player }) : null;
  const items = createCollectibles({ S: dyn, scene, place, player, hud });
  const race = place.race ? createRace({ S, scene, race: place.race, player, cam, hud }) : null;
  const wardrobe = createWardrobe({ player, cam, hud, isBusy: () => !!race?.active });

  const stats = bakeStatic(staticRoot);

  const ctx = { engine, scene, camera, colliders, player, cam, hud, input, crowd, items, race, wardrobe, stats };

  engine.onUpdate((dt, t) => {
    player.update(dt, t);
    crowd?.update(dt);
    world.update?.(dt, t, ctx);
    items.update(dt, t);
    race?.update(dt, t);
    wardrobe.update(dt, t);
    cam.update(dt, { dragging: input.dragging, moving: player.moving, spin: input.camTurn() });
  });
  engine.start();
  cam.update(0, { snap: true });

  // 개발할 때 콘솔에서 살펴보기 쉽게
  window.miniverse = ctx;
  return ctx;
}
