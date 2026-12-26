import type { App } from './app';

/** Cesta od spuštění do hlavního menu. */
export async function boot(app: App, q: URLSearchParams): Promise<void> { if (q.has('dev')) return; void app; }
