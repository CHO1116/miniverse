/** 작은 DOM 도우미: h('button.chip#id', { onclick }, '글자') */
export function h(sel, props = {}, ...children) {
  const [, tag = 'div', rest = ''] = sel.match(/^([a-z0-9]*)(.*)$/i);
  const el = document.createElement(tag || 'div');
  for (const part of rest.match(/[.#][^.#]+/g) || []) {
    if (part[0] === '.') el.classList.add(part.slice(1)); else el.id = part.slice(1);
  }
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k in el && k !== 'type') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat()) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
  return el;
}

/** 누른 뒤 포커스를 풀어서 스페이스바(점프)가 단추를 다시 누르지 않게 한다 */
export function button(sel, props, ...children) {
  const b = h(`button${sel}`, { type: 'button', ...props }, ...children);
  b.addEventListener('click', () => b.blur());
  return b;
}

/** 받침에 따라 조사를 붙인다: josa('열쇠', '을', '를') → '열쇠를' */
export function josa(word, withFinal, withoutFinal) {
  const c = word.charCodeAt(word.length - 1);
  const hasFinal = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 !== 0;
  return word + (hasFinal ? withFinal : withoutFinal);
}
