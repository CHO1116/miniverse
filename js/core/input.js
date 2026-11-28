/**
 * 키보드·조이스틱·화면 터치를 한데 모은다.
 * 다른 코드는 axes()/takeJump()로 "어떻게 움직이고 싶은지"만 읽고,
 * 화면 드래그·탭은 on('look' | 'zoom' | 'tap')로 받는다.
 */
const TOUCH_HTML = `
  <div id="joy"><div id="knob"></div></div>
  <div id="btns">
    <button class="tbtn" id="runBtn" type="button">달리기</button>
    <button class="tbtn" id="jumpBtn" type="button">점프</button>
  </div>`;

export function createInput(canvas) {
  const keys = new Set();
  let jumpQueued = false;
  let runToggle = false;
  const handlers = { look: [], zoom: [], tap: [], gesture: [], touchmode: [] };
  const emit = (name, ...a) => { for (const f of handlers[name]) f(...a); };

  /* ---------- 키보드 ---------- */
  addEventListener('keydown', e => {
    emit('gesture');
    if (e.target.closest?.('input, textarea, select')) return;
    keys.add(e.code);
    if (e.code === 'Space' && !e.repeat) jumpQueued = true;
    // 스페이스·화살표로 화면이 스크롤되거나 포커스된 단추가 눌리지 않게
    if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
  });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('blur', () => keys.clear());
  addEventListener('pointerdown', () => emit('gesture'));

  /* ---------- 휴대폰: 조이스틱과 단추 ---------- */
  const touchRoot = document.createElement('div');
  touchRoot.id = 'touch';
  touchRoot.innerHTML = TOUCH_HTML;
  document.body.appendChild(touchRoot);
  const joyEl = touchRoot.querySelector('#joy');
  const knob = touchRoot.querySelector('#knob');
  const runBtn = touchRoot.querySelector('#runBtn');
  const jumpBtn = touchRoot.querySelector('#jumpBtn');

  let touchMode = false;
  function enableTouch() {
    if (touchMode) return;
    touchMode = true;
    document.body.classList.add('touch');
    emit('touchmode');
  }
  if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) enableTouch();
  addEventListener('touchstart', enableTouch, { once: true, passive: true });

  const joy = { x: 0, y: 0, id: null };
  function moveJoy(e) {
    const r = joyEl.getBoundingClientRect(), R = r.width / 2, m = R * 0.62;
    let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
    const l = Math.hypot(dx, dy);
    if (l > m) { dx *= m / l; dy *= m / l; }
    joy.x = dx / m; joy.y = dy / m;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  }
  joyEl.addEventListener('pointerdown', e => {
    joy.id = e.pointerId;
    try { joyEl.setPointerCapture(e.pointerId); } catch { /* 일부 브라우저 */ }
    moveJoy(e);
    e.preventDefault();
  });
  joyEl.addEventListener('pointermove', e => { if (e.pointerId === joy.id) moveJoy(e); });
  const endJoy = e => {
    if (e.pointerId !== joy.id) return;
    joy.id = null; joy.x = joy.y = 0; knob.style.transform = '';
  };
  joyEl.addEventListener('pointerup', endJoy);
  joyEl.addEventListener('pointercancel', endJoy);
  jumpBtn.addEventListener('pointerdown', e => { jumpQueued = true; e.preventDefault(); });
  runBtn.addEventListener('pointerdown', e => {
    runToggle = !runToggle;
    runBtn.classList.toggle('on', runToggle);
    e.preventDefault();
  });
  for (const el of [joyEl, runBtn, jumpBtn]) el.addEventListener('contextmenu', e => e.preventDefault());

  /* ---------- 화면: 드래그로 둘러보기, 탭으로 이동, 휠로 확대 ---------- */
  let down = null;
  canvas.addEventListener('pointerdown', e => {
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, drag: false, id: e.pointerId };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly;
    down.lx = e.clientX; down.ly = e.clientY;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.drag = true;
    if (down.drag) emit('look', dx, dy);
  });
  const endDown = e => {
    if (!down || e.pointerId !== down.id) return;
    if (!down.drag && e.type === 'pointerup') emit('tap', e.clientX, e.clientY);
    down = null;
  };
  canvas.addEventListener('pointerup', endDown);
  canvas.addEventListener('pointercancel', endDown);
  canvas.addEventListener('wheel', e => { emit('zoom', e.deltaY); e.preventDefault(); }, { passive: false });

  return {
    on(name, fn) { handlers[name].push(fn); },
    get touchMode() { return touchMode; },
    get dragging() { return !!(down && down.drag); },

    /**
     * 화면 기준으로 가고 싶은 방향.
     *  x: 오른쪽(+)/왼쪽(-), y: 화면 안쪽(+)/카메라 쪽(-). 길이는 0~1 (조이스틱은 민 만큼).
     *  run: 달리기
     */
    move() {
      let x = 0, y = 0;
      if (keys.has('KeyW') || keys.has('ArrowUp')) y += 1;
      if (keys.has('KeyS') || keys.has('ArrowDown')) y -= 1;
      if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
      if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
      if (joy.id !== null && Math.hypot(joy.x, joy.y) > 0.18) { x += joy.x; y -= joy.y; }
      const len = Math.hypot(x, y);
      if (len > 1) { x /= len; y /= len; }
      return { x, y, run: keys.has('ShiftLeft') || keys.has('ShiftRight') || runToggle };
    },

    /** 키보드로 시점 돌리기: Q 왼쪽(-) / E 오른쪽(+) */
    camTurn() { return (keys.has('KeyE') ? 1 : 0) - (keys.has('KeyQ') ? 1 : 0); },

    /** 이번 프레임에 점프를 눌렀는가 (한 번 읽으면 지워진다) */
    takeJump() { const j = jumpQueued; jumpQueued = false; return j; },
  };
}
