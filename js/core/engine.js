/**
 * 렌더러·장면·카메라·빛과 매 프레임 루프.
 * 장소마다 다른 것은 옵션으로 받고, 매 프레임 할 일은 onUpdate로 등록한다.
 */
import * as THREE from 'three';

export function createEngine({ sky = 0x9fd4f5, fog = [70, 170], ground = 0x5f8a45, shadowExtent = 45 } = {}) {
  // 휴대폰은 화소 수를 줄이고 계단 현상 보정을 꺼서 배터리와 발열을 아낀다.
  const coarse = matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, coarse ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  document.body.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(sky);
  scene.fog = new THREE.Fog(sky, fog[0], fog[1]);

  const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 400);

  scene.add(new THREE.HemisphereLight(0xe4f4ff, ground, 1.4));
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.6);
  sun.position.set(35, 55, 25);
  sun.castShadow = true;
  const sm = coarse ? 1024 : 2048;
  sun.shadow.mapSize.set(sm, sm);
  Object.assign(sun.shadow.camera, { left: -shadowExtent, right: shadowExtent, top: shadowExtent, bottom: -shadowExtent, near: 1, far: 160 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);
  const SUN_OFFSET = new THREE.Vector3(35, 55, 25);
  let shadowTarget = null;

  const updaters = [];
  const resizers = [];
  const clock = new THREE.Clock(false);
  let portrait = innerHeight > innerWidth;

  function resize() {
    portrait = innerHeight > innerWidth;
    camera.fov = portrait ? 66 : 55;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    for (const fn of resizers) fn(portrait);
  }
  addEventListener('resize', resize);

  function frame() {
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    for (const fn of updaters) fn(dt, t);
    if (shadowTarget) {
      // 그림자 범위를 캐릭터 주변으로 옮겨서, 넓은 맵에서도 좁은 범위를 선명하게 그린다
      const p = shadowTarget.position, x = Math.round(p.x / 2) * 2, z = Math.round(p.z / 2) * 2;
      sun.target.position.set(x, 0, z);
      sun.position.set(x + SUN_OFFSET.x, SUN_OFFSET.y, z + SUN_OFFSET.z);
    }
    renderer.render(scene, camera);
  }

  return {
    renderer, scene, camera, sun, coarse,
    get portrait() { return portrait; },
    onUpdate: fn => updaters.push(fn),
    onResize: fn => resizers.push(fn),
    /** 그림자가 이 물체 주변에 생기게 한다 */
    followShadow(obj) { shadowTarget = obj; },
    start() {
      resize();
      clock.start();
      // setAnimationLoop은 탭이 숨겨지면 저절로 멈춘다.
      renderer.setAnimationLoop(frame);
    },
  };
}
