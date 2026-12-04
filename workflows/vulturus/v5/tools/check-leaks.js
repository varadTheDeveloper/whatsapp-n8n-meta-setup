#!/usr/bin/env node
// Fails (exit 1) if anything in this folder looks like a real ID, phone number, e-mail or private URL.
//   node tools/check-leaks.js                       generic patterns only
//   node tools/check-leaks.js --config cfg.json     also every real value in your private config
const fs = require('fs');
const path = require('path');
const { ROOT, VALUE_KEYS, arg } = require('./lib');

const cfgPath = arg('config');
const cfg = cfgPath ? JSON.parse(fs.readFileSync(cfgPath, 'utf8')) : {};
const real = [];
for (const k of VALUE_KEYS) if (cfg[k] !== undefined && String(cfg[k]).length >= 6) real.push(...String(cfg[k]).split(','));
for (const c of Object.values(cfg.credentials || {})) if (c.id) real.push(c.id);

const patterns = [
  [/(?<![\d.])(?:\+?91[\s-]?)?[6-9]\d{9}(?![\d.])/g, 'phone number'],
  [/[A-Za-z0-9_-]{40,46}(?=\/|"|$)/g, 'long Google-style ID'],
  [/[\w.+-]+@(?!example\.com)[\w-]+\.(?:com|in|org|net)/g, 'e-mail'],
  [/https?:\/\/[\w.-]*(?:pikapod|n8n\.cloud)[^\s"')]*/g, 'n8n instance URL'],
];
const allow = [/9000000\d{3}/, /9999900\d{3}/]; // fake test numbers used in tests
const skipDirs = new Set(['node_modules', 'dist', '.git']);
let hits = 0;
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) { if (!skipDirs.has(f)) walk(p); continue; }
    if (!/\.(js|json|md|txt)$/.test(f) || f === 'config.json') continue;
    const s = fs.readFileSync(p, 'utf8');
    for (const r of real) if (s.includes(r)) { hits++; console.error('REAL VALUE', path.relative(ROOT, p), JSON.stringify(r.slice(0, 6) + '…')); }
    for (const [re, what] of patterns) for (const m of s.match(re) || []) {
      if (allow.some(a => a.test(m))) continue;
      hits++; console.error(what.padEnd(22), path.relative(ROOT, p), m.slice(0, 8) + '…');
    }
  }
})(ROOT);
if (hits) { console.error(`\n${hits} possible leak(s). Replace them with <PLACEHOLDERS> before committing.`); process.exit(1); }
console.log('leak check: clean');
