// Snímky z prohlížečky: node tools/shot.cjs vystup.png "<js nad V>" [sirka] [vyska] [dotaz]
const { chromium } = require('playwright');
(async () => {
  const [out, js, w = '1280', h = '720', q = 'q=1&tex=256'] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +w, height: +h } }); p.on('console', (m) => { const t = m.text(); if (!/GPU stall|vite/.test(t)) console.log('[' + m.type() + ']', t.slice(0, 1800)); }); p.on('pageerror', (e) => console.log('[chyba]', e.message));
  const t = Date.now(); await p.goto('http://127.0.0.1:5199/tools/viewer.html?' + q); await p.waitForFunction('window.ready===true', null, { timeout: 180000 }); const steps = js.split('@@'); let i = 0; for (const s of steps) { const r = await p.evaluate(`(async()=>{${s}})()`); if (r !== undefined) console.log(JSON.stringify(r)); await p.evaluate('V.draw(6)'); await p.screenshot({ path: steps.length > 1 ? out.replace('.png', `_${i}.png`) : out, timeout: 120000 }); i++; } console.log('ms', Date.now() - t); await b.close();
})();
