import { readFileSync, writeFileSync } from 'node:fs';
const p = 'dist/sw.js';
writeFileSync(p, readFileSync(p, 'utf8').replace('lucky9-v1', 'lucky9-' + Date.now()));
