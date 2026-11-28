/**
 * 상자·원기둥·원뿔·공 도우미.
 *
 * 최적화 두 가지:
 *  1. 같은 크기의 도형과 같은 색의 재질은 한 번만 만들어 함께 쓴다.
 *  2. 움직이지 않는 물체는 bakeStatic()으로 재질별로 하나의 메시로 합친다.
 *     학교처럼 도형이 수백 개인 장면도 그리기 호출이 수십 번으로 줄어든다.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const geoCache = new Map();
const matCache = new Map();

function cachedGeo(key, make) {
  let g = geoCache.get(key);
  if (!g) geoCache.set(key, g = make());
  return g;
}

/** 숫자 색이면 공용 재질, 재질 객체면 그대로 */
export function mat(c) {
  if (typeof c !== 'number') return c;
  let m = matCache.get(c);
  if (!m) matCache.set(c, m = new THREE.MeshLambertMaterial({ color: c }));
  return m;
}

/** 빛을 받지 않고 은은하게 빛나는 반투명 재질 (반짝임, 빛기둥 등) */
export function glowMat(color, opacity = 0.5) {
  return new THREE.MeshBasicMaterial({
    color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, fog: true,
  });
}

/**
 * 도형 도우미 묶음을 만든다. parent를 주지 않으면 defaultParent에 붙는다.
 * @param {THREE.Object3D} defaultParent
 */
export function createShapes(defaultParent) {
  function put(geo, c, x, y, z, parent = defaultParent) {
    const m = new THREE.Mesh(geo, mat(c));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  return {
    root: defaultParent,
    box: (w, h, d, c, x, y, z, p) =>
      put(cachedGeo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), c, x, y, z, p),
    cyl: (rt, rb, h, c, x, y, z, p, seg = 16, open = false) =>
      put(cachedGeo(`c${rt},${rb},${h},${seg},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open)), c, x, y, z, p),
    cone: (r, h, c, x, y, z, p, seg = 12) =>
      put(cachedGeo(`k${r},${h},${seg}`, () => new THREE.ConeGeometry(r, h, seg)), c, x, y, z, p),
    ball: (r, c, x, y, z, p, ws = 16, hs = 12) =>
      put(cachedGeo(`s${r},${ws},${hs}`, () => new THREE.SphereGeometry(r, ws, hs)), c, x, y, z, p),
  };
}

/**
 * root 아래의 모든 메시를 재질·그림자 설정별로 합쳐 root를 대신한다.
 * 합친 뒤에는 개별 메시를 움직일 수 없으니, 움직이는 것은 root 밖에 둔다.
 * @returns {{ before: number, after: number }} 합치기 전후 메시 수
 */
export function bakeStatic(root) {
  const parent = root.parent;
  root.updateMatrixWorld(true);
  const buckets = new Map();
  let before = 0;
  root.traverse(o => {
    if (!o.isMesh) return;
    before++;
    const key = `${o.material.uuid}|${+o.castShadow}${+o.receiveShadow}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, b = { material: o.material, cast: o.castShadow, receive: o.receiveShadow, geos: [] });
    b.geos.push(o.geometry.clone().applyMatrix4(o.matrixWorld));
  });

  const baked = new THREE.Group();
  baked.name = 'static';
  for (const b of buckets.values()) {
    const merged = mergeGeometries(b.geos, false);
    for (const g of b.geos) g.dispose();
    const mesh = new THREE.Mesh(merged, b.material);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.matrixAutoUpdate = false;
    baked.add(mesh);
  }
  baked.matrixAutoUpdate = false;
  parent.remove(root);
  parent.add(baked);
  return { before, after: baked.children.length };
}

/** 글자를 그린 캔버스 텍스처 재질 (간판 등) */
export function textMaterial(draw, w = 512, h = 128) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshLambertMaterial({ map: tex });
}

/** 머리 위에 뜨는 이름표 (항상 카메라를 바라봄) */
export function labelSprite(text, { color = '#23324a', bg = 'rgba(255,255,255,0.88)', height = 0.42 } = {}) {
  const c = document.createElement('canvas');
  const ctx = c.getContext('2d');
  const font = 'bold 40px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif';
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 36, h = 60;
  c.width = w; c.height = h;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(0, 0, w, h, 30); ctx.fill();
  ctx.font = font; ctx.fillStyle = color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 2);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false, transparent: true }));
  sprite.scale.set(height * w / h, height, 1);
  return sprite;
}
