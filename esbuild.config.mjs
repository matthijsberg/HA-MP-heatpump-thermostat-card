import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(resolve(__dirname, 'package.json'), 'utf8'));

await build({
  entryPoints: [resolve(__dirname, 'src/index.ts')],
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  outfile: resolve(__dirname, 'dist/heatpump-thermostat-card.js'),
  minify: true,
  sourcemap: false,
  define: {
    __CARD_VERSION__: JSON.stringify(pkg.version),
  },
  banner: {
    js: `/* heatpump-thermostat-card v${pkg.version} | MIT License */`,
  },
});

// Also emit standalone zero-dependency Daikin P1P2 error library bundle for direct reuse
await build({
  entryPoints: [resolve(__dirname, 'src/daikin-p1p2-errors/index.ts')],
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  outfile: resolve(__dirname, 'dist/daikin-p1p2-errors.js'),
  minify: true,
  sourcemap: false,
  banner: {
    js: `/* daikin-p1p2-errors v${pkg.version} | MIT License */`,
  },
});

console.log(`Built dist/heatpump-thermostat-card.js and dist/daikin-p1p2-errors.js (v${pkg.version})`);
