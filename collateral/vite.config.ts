import { defineConfig, type Plugin } from 'vite';

/** Vloží veškerý JS a CSS přímo do index.html, aby šla hra spustit dvojklikem bez serveru. */
function singleFile(): Plugin {
  return {
    name: 'collateral-single-file',
    enforce: 'post',
    generateBundle(_opts, bundle) {
      const html = bundle['index.html'];
      if (!html || html.type !== 'asset') return;
      let src = String(html.source);
      for (const [name, item] of Object.entries(bundle)) {
        if (item.type === 'chunk') {
          const code = item.code.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
          src = src.replace(new RegExp(`\\s*<script[^>]*src="[^"]*${esc(item.fileName)}"[^>]*></script>`), '');
          src = src.replace('</body>', () => `<script>${code}</script>\n</body>`);
          delete bundle[name];
        } else if (item.fileName.endsWith('.css')) {
          const css = String(item.source);
          src = src.replace(new RegExp(`\\s*<link[^>]*href="[^"]*${esc(item.fileName)}"[^>]*>`), () => `\n<style>${css}</style>`);
          delete bundle[name];
        }
      }
      html.source = src;
    },
  };
}
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default defineConfig({
  base: './',
  plugins: [singleFile()],
  build: {
    target: 'es2022',
    outDir: 'dist',
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 20_000,
    modulePreload: false,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true, name: 'Collateral' } },
  },
  server: { host: '127.0.0.1' },
});
