/**
 * 장소 하나를 띄우는 공통 순서.
 * 장소 폴더의 main.js는 이 함수에 "장소 데이터 + 세상 만들기 + 배경음"만 넘기면 된다.
 *
 *   startPlace({ place, buildWorld, ambient })
 *
 * buildWorld({ S, scene, colliders }) 는 움직이지 않는 것을 S(합쳐질 그룹)에,
 * 움직이는 것을 scene에 만들고 { update(dt, t, ctx), ball? } 를 돌려준다.
 * 장소 데이터에 있는 것(숨은 물건, 달리기, 축구, 사람, 부탁, 가게)만 켜진다.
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
import { createDialog } from './ui/dialog.js';
import { createNotebook } from './ui/notebook.js';
import { anySheetOpen } from './ui/sheet.js';
import { createWallet } from './systems/wallet.js';
import { createInteract } from './systems/interact.js';
import { createCollectibles } from './systems/collectibles.js';
import { createRace } from './systems/race.js';
import { createSoccer } from './systems/soccer.js';
import { createShop } from './systems/shop.js';
import { createPeople } from './systems/people.js';
import { createQuests } from './systems/quests.js';
import { createWardrobe } from './systems/wardrobe.js';

const HINT = 'WASD·방향키로 걷기 · Shift 달리기 · Space 점프 · F 말 걸기 · 드래그나 Q E로 시점 돌리기';
const TOUCH_HINT = '조이스틱을 민 쪽으로 걷기 · 화면을 끌어 시점 돌리기';

export function startPlace({ place, buildWorld, ambient, groundColor }) {
  document.title = `${place.name} · miniverse`;
  const engine = createEngine({ sky: place.sky, ground: groundColor });
  const { scene, camera, renderer } = engine;

  // 움직이지 않는 것은 여기 모았다가 마지막에 한꺼번에 합친다
  const staticRoot = new THREE.Group();
  scene.add(staticRoot);
  const S = createShapes(staticRoot);
  const dyn = createShapes(scene);       // 움직이는 것용
  const colliders = new Colliders(place.bounds);

  const world = buildWorld({ S, scene, colliders }) || {};

  /* ---------- 화면과 조작 ---------- */
  const hud = createHud({ title: place.name, hint: HINT, touchHint: TOUCH_HINT });
  const input = createInput(renderer.domElement);
  if (input.touchMode) hud.useTouchHint();
  input.on('touchmode', () => hud.useTouchHint());
  input.on('gesture', () => audio.start());
  if (ambient) audio.onAmbient(ambient);

  const player = new Player({ S: dyn, scene, camera, colliders, input, outfit: store.get().outfit, spawn: place.spawn });
  const cam = new FollowCamera(camera, player.g, colliders);
  input.on('look', (dx, dy) => cam.look(dx, dy));
  input.on('zoom', d => cam.zoom(d));
  engine.onResize(portrait => { cam.portrait = portrait; });
  engine.followShadow(player.g);

  const crowds = (place.crowds || []).map(area => createCrowd({ S: dyn, scene, colliders, area, player }));

  /* ---------- 놀이 기능 ---------- */
  const wallet = createWallet({ hud });
  const notebook = createNotebook({ hud });
  const dialog = createDialog({ player });
  // 미니게임·대화 중에는 다른 일을 시작하지 않는다
  let race = null, soccer = null;
  const busy = () => !!(race?.active || soccer?.active || dialog.isOpen);
  const interact = createInteract({ player, input, canUse: () => !busy() && !anySheetOpen() && !player.frozen });

  const items = createCollectibles({ S: dyn, scene, place, player, hud, notebook });
  race = place.race ? createRace({ S, scene, race: place.race, player, cam, hud, wallet, canStart: () => !busy() }) : null;
  soccer = place.soccer && world.ball ? createSoccer({ S: dyn, scene, cfg: place.soccer, ball: world.ball, player, cam, hud, wallet }) : null;
  const shop = place.shops ? createShop({ shops: place.shops, wallet, player, hud }) : null;
  let quests = null;
  const people = place.people ? createPeople({
    S: dyn, scene, colliders, defs: place.people, player, interact,
    onTalk: id => quests.talk(id), canTalk: () => true,
  }) : null;
  if (people) quests = createQuests({ S: dyn, scene, place, people, dialog, hud, notebook, wallet, shop, soccer, player });
  const wardrobe = createWardrobe({ player, cam, hud, isBusy: busy });

  const stats = bakeStatic(staticRoot);

  /* ---------- 위치 이름 (학교 → 동네) ---------- */
  const zoneName = p => (place.zones || []).find(z => p.x > z.x0 && p.x < z.x1 && p.z > z.z0 && p.z < z.z1)?.name ?? place.name;

  const ctx = { engine, scene, camera, colliders, player, cam, hud, input, crowds, items, race, soccer, shop, people, quests, wardrobe, wallet, dialog, notebook, stats };

  engine.onUpdate((dt, t) => {
    player.update(dt, t);
    for (const c of crowds) c.update(dt);
    world.update?.(dt, t, ctx);
    items.update(dt, t);
    race?.update(dt, t);
    soccer?.update(dt, t);
    people?.update(dt, t);
    quests?.update(dt, t);
    shop?.update();
    wardrobe.update(dt, t);
    interact.update();
    hud.setTitle(zoneName(player.position));
    cam.update(dt, { dragging: input.dragging, moving: player.moving, spin: input.camTurn() });
  });
  engine.start();
  cam.update(0, { snap: true });

  // 개발할 때 콘솔에서 살펴보기 쉽게
  window.miniverse = ctx;
  return ctx;
}
