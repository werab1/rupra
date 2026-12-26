import '../ui/style.css';
import { loadSettings } from '../save/settings';
import { App } from './app';
import { boot } from './boot';

const FONTS = ['400 20px Anton', '400 20px Jost', '600 20px Jost', '400 20px CaveatBrush', '400 20px VT323', '400 20px SpecialElite', '400 20px CourierPrime', '700 20px CourierPrime', '400 20px BarlowCondensed', '600 20px BarlowCondensed'];
async function go(): Promise<void> {
  const Q = new URLSearchParams(location.search); const set = await loadSettings(); await Promise.all(FONTS.map((f) => document.fonts.load(f, 'Příliš žluťoučký kůň'))).catch(() => undefined); if (Q.has('q')) { set.quality = Math.max(0, Math.min(2, Number(Q.get('q')))) as 0 | 1 | 2; set.dyn = false; }
  const app = new App(document.getElementById('c') as HTMLCanvasElement, document.getElementById('ui')!, set, Number(Q.get('tex') ?? 0)); if (Q.has('dev')) { (window as unknown as { G: App }).G = app; app.manual = Q.get('dev') === 'manual'; } app.start(); document.getElementById('boot')?.remove(); (window as unknown as { ready: boolean }).ready = true; await boot(app, Q);
}
go().catch((e: unknown) => { const b = document.getElementById('boot'); if (b) b.textContent = 'Hru se nepodařilo spustit: ' + (e instanceof Error ? e.message : String(e)); console.error(e); });
