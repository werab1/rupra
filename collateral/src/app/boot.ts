import type { App } from './app';
import { Flow } from './flow';

/** Cesta od spuštění do hlavního menu. */
export async function boot(app: App, q: URLSearchParams): Promise<void> {
  uiSounds(app); const f = new Flow(app); if (q.has('dev')) { (window as unknown as { F: Flow }).F = f; if (!q.has('flow')) return; } await f.start();
}
/** Zvuky tlačítek na jednom místě, ne u každého zvlášť. */
function uiSounds(app: App): void {
  let last: EventTarget | null = null; const hit = (t: EventTarget | null): HTMLButtonElement | null => (t instanceof Element ? t.closest('button') : null);
  app.ui.addEventListener('pointerover', (e) => { const b = hit(e.target); if (b && b !== last && !b.disabled) app.audio.ui('tick', 0.35); last = b; }); app.ui.addEventListener('focusin', (e) => { if (hit(e.target) && app.input.device !== 'kb') app.audio.ui('tick', 0.35); }); app.ui.addEventListener('click', (e) => { if (hit(e.target)) app.audio.ui('select', 0.6); });
}
