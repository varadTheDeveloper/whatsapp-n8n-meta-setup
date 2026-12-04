#!/usr/bin/env node
// templates/*.json + code/ + prompts/ + YOUR private config.json  ->  dist/*.json ready to import into n8n.
//   node tools/render.js --config ../../../config.json            (writes dist/)
//   node tools/render.js --config cfg.json --out /tmp/out
// Import: n8n -> Workflows -> "Import from File", or POST the JSON to the n8n public API.
const path = require('path');
const crypto = require('crypto');
const { CODE_FILES, PROMPT_FILES, TEMPLATES, VALUE_KEYS, read, write, loadConfig, arg, mapDeep } = require('./lib');

require('./build-brain'); // always ship the Brain built from code/src
const cfg = loadConfig(arg('config'));
const out = arg('out', 'dist');
const missing = new Set();
const noCred = new Set();

function fill(s) {
  if (typeof s !== 'string') return s;
  const m = s.match(/^@file:(.+)$/);
  if (m) s = read(m[1]);
  // whole value is one placeholder -> keep the config type (numbers stay numbers)
  const whole = s.match(/^<([A-Z_]+)>$/);
  if (whole && VALUE_KEYS.includes(whole[1]) && cfg[whole[1]] !== undefined) return cfg[whole[1]];
  return s.replace(/<([A-Z_]+)>/g, (all, k) => {
    if (!VALUE_KEYS.includes(k)) return all; // e.g. "<b>" inside a prompt
    if (cfg[k] === undefined || cfg[k] === '') { missing.add(k); return all; }
    return String(cfg[k]);
  });
}

for (const [kind, tpl] of Object.entries(TEMPLATES)) {
  const wf = JSON.parse(read(tpl));
  for (const n of wf.nodes) {
    if (n.credentials) {
      for (const t of Object.keys(n.credentials)) {
        const c = (cfg.credentials || {})[t];
        if (c && c.id) n.credentials[t] = { id: c.id, name: c.name || t };
        else { delete n.credentials[t]; noCred.add(t); }
      }
      if (!Object.keys(n.credentials).length) delete n.credentials;
    }
    if (n.type === 'n8n-nodes-base.webhook') n.webhookId = n.webhookId || crypto.randomUUID();
  }
  const filled = mapDeep(wf, fill);
  // sanity: every code/prompt marker resolved
  const left = JSON.stringify(filled).match(/@file:[^"]+/g);
  if (left) throw new Error('unresolved file markers: ' + left.join(', '));
  write(path.join(out, path.basename(tpl)), JSON.stringify(filled, null, 2));
  console.log('rendered', path.join(out, path.basename(tpl)), '(' + filled.nodes.length + ' nodes)');
}
if (noCred.size) console.log('\nNo credential id in config for: ' + [...noCred].join(', ') + '\n  -> after import, open each red node and pick the credential (see REBUILD.md step 6).');
if (missing.size) { console.warn('\nNOT FILLED (still placeholders):\n  ' + [...missing].join('\n  ')); process.exitCode = 2; }
