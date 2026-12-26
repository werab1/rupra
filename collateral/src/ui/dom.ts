/** Malé pomůcky pro stránku. Žádný rámec, jen prvky a texty. */
export type Kid = Node | string | null | undefined | false;
export function h<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: Kid[]): HTMLElementTagNameMap[K] { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids) if (k) e.append(k); return e; }
export const clear = (e: Element): void => { while (e.firstChild) e.firstChild.remove(); };
const last = new WeakMap<Element, Record<string, string>>(); const memo = (e: Element): Record<string, string> => { let m = last.get(e); if (!m) last.set(e, (m = {})); return m; };
/** Zapíše jen změnu, aby se zbytečně nepřepočítávalo rozložení. */
export const txt = (e: Element, s: string): void => { const m = memo(e); if (m.t !== s) { m.t = s; e.textContent = s; } };
export const cls = (e: Element, c: string, on: boolean): void => { const m = memo(e); const v = on ? '1' : '0'; if (m['c' + c] !== v) { m['c' + c] = v; e.classList.toggle(c, on); } };
export const css = (e: HTMLElement | SVGElement, k: string, v: string): void => { const m = memo(e); if (m['s' + k] !== v) { m['s' + k] = v; e.style.setProperty(k, v); } };
export const attr = (e: Element, k: string, v: string): void => { const m = memo(e); if (m['a' + k] !== v) { m['a' + k] = v; e.setAttribute(k, v); } };
export function btn(label: string, on: () => void, c = 'btn'): HTMLButtonElement { const b = h('button', c, label); b.type = 'button'; b.addEventListener('click', (e) => { e.preventDefault(); on(); }); return b; }
export const svg = (s: string, c = ''): HTMLElement => { const d = h('span', c); d.innerHTML = s; return d; };
/** Posun fokusu šipkami i gamepadem podle skutečné polohy na obrazovce. */
export function moveFocus(root: HTMLElement, dx: number, dy: number): void {
  const l = [...root.querySelectorAll<HTMLElement>('button,input,select,textarea,[tabindex="0"]')].filter((e) => !(e as HTMLButtonElement).disabled && e.offsetParent !== null); if (!l.length) return; const cur = document.activeElement as HTMLElement | null; if (!cur || !l.includes(cur)) { l[0]!.focus(); return; } const a = cur.getBoundingClientRect(); const ax = a.left + a.width / 2, ay = a.top + a.height / 2; let b: HTMLElement | null = null, bs = 1e9; for (const e of l) { if (e === cur) continue; const r = e.getBoundingClientRect(); const x = Math.max(r.left, Math.min(ax, r.right)) - ax, y = Math.max(r.top, Math.min(ay, r.bottom)) - ay; const X = dx ? (dx > 0 ? r.left - a.right : a.left - r.right) : Math.abs(x), Y = dy ? (dy > 0 ? r.top - a.bottom : a.top - r.bottom) : Math.abs(y); const f = dx ? X : Y, s = dx ? Y : X; if (f < -4) continue; const q = f + s * 2.4; if (q < bs) { bs = q; b = e; } } if (b) { b.focus(); b.scrollIntoView({ block: 'nearest' }); }
}
