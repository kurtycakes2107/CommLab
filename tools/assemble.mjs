#!/usr/bin/env node
// After `vite build` (dist/) and the single-file build (dist-single/): put the single-file build into the site as
// commslab-offline.html, which is what the in-app "Save an offline copy" hands out when the page is served as separate files.
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(import.meta.dirname, '..');
const from = path.join(root, 'dist-single/index.html'), to = path.join(root, 'dist/commslab-offline.html');
if (!fs.existsSync(from) || !fs.existsSync(path.join(root, 'dist/index.html'))) { console.error('Run the site build and the single-file build first (npm run build).'); process.exit(1); }
fs.copyFileSync(from, to);
console.log(`dist/commslab-offline.html  ${(fs.statSync(to).size / 1048576).toFixed(2)} MB`);
