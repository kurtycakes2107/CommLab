import { defineConfig } from 'vitest/config';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Two builds from one source:
//   npm run build:site    -> dist/         multi-file site (what Vercel serves)
//   npm run build:single  -> dist-single/  one self-contained commslab.html (works from file://, can be emailed)
const single = process.env.COMMSLAB_SINGLE === '1';

// The in-app "Save an offline copy" (src/sync/offline-sync.js, syOfflineHtml) rebuilds a standalone page from the
// elements of the *running* page that carry `data-keep`. In the single-file build the bundle is inlined, so the
// inlined <script> and <style> must carry the marker too, exactly as in the v34 file.
const keepMarker = {
  name: 'commslab-data-keep',
  transformIndexHtml: {
    order: 'post',
    handler: (html) => html
      .replace('<script type="module"', '<script data-keep type="module"')
      .replace('<link rel="stylesheet" crossorigin href="./', '<link data-keep rel="stylesheet" crossorigin href="./'),
  },
};

export default defineConfig({
  base: './',                                   // relative asset paths: the build works from any folder or sub-path
  plugins: single ? [viteSingleFile({ removeViteModuleLoader: true }), keepMarker] : [],
  build: {
    outDir: single ? 'dist-single' : 'dist',
    emptyOutDir: true,
    target: 'es2020',
    sourcemap: !single,
    chunkSizeWarningLimit: 2500,                // lesson, glossary and question data are still bundled with the code (see TODO.md)
    cssCodeSplit: !single,
  },
  test: { environment: 'node', include: ['tests/**/*.test.js'] },
});
