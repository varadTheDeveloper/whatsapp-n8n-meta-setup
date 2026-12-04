#!/usr/bin/env node
// Refresh the repo from a workflow exported out of n8n (the reverse of render.js).
//   node tools/extract.js --config <private config.json> --kind bot  --in <exported bot workflow.json>
//   node tools/extract.js --config <private config.json> --kind sync --in <exported listings workflow.json>
// It: strips instance-only fields, swaps real IDs/numbers for <PLACEHOLDERS>, moves Code-node code
// and the two AI prompts into code/ and prompts/, writes templates/*.json, then runs the leak check.
// The Brain node is NOT extracted: its source of truth is code/src/* (edit there, then build).
const fs = require('fs');
const { CODE_FILES, PROMPT_FILES, TEMPLATES, VALUE_KEYS, CRED_ID, CRED_NAME, read, write, loadConfig, arg, mapDeep } = require('./lib');

const cfg = loadConfig(arg('config'));
const kind = arg('kind');
if (!TEMPLATES[kind]) throw new Error('--kind bot|sync');
const raw = JSON.parse(fs.readFileSync(arg('in'), 'utf8'));
const src = raw.nodes ? raw : raw.workflow || raw.data;

// longest real values first so a phone inside a longer string is handled correctly
const pairs = VALUE_KEYS.filter(k => cfg[k] !== undefined && cfg[k] !== '').map(k => [String(cfg[k]), `<${k}>`]);
for (const p of String(cfg.ADMIN_PHONES || '').split(',').map(s => s.trim()).filter(Boolean)) pairs.push([p, '<ADMIN_PHONE>']);
pairs.sort((a, b) => b[0].length - a[0].length);
const scrub = s => { for (const [real, ph] of pairs) s = s.split(real).join(ph); return s; };

const wf = { name: src.name, nodes: src.nodes, connections: src.connections, settings: { executionOrder: (src.settings || {}).executionOrder || 'v1' } };
const written = {};
for (const n of wf.nodes) {
  delete n.webhookId;
  if (n.credentials) for (const t of Object.keys(n.credentials)) n.credentials[t] = { id: CRED_ID(t), name: CRED_NAME(t) };
  const file = CODE_FILES[n.name];
  if (n.type === 'n8n-nodes-base.code' && file) {
    if (n.name !== 'Brain') {
      let code = n.parameters.jsCode;
      if (n.name === 'Broker Command') // admins come from config, not hard-coded numbers
        code = code.replace(/const ADMINS = \[[^\]]*\];[^\n]*/, "const ADMINS = String('<ADMIN_PHONES>').split(',').map(s => s.trim()).filter(Boolean); // set in config.json");
      code = scrub(code);
      if (written[file] !== undefined && written[file] !== code) throw new Error(`nodes sharing ${file} differ: ${n.name}`);
      written[file] = code;
      write(file, code);
    }
    n.parameters.jsCode = '@file:' + file;
  } else if (n.type === 'n8n-nodes-base.code') console.warn('WARN: Code node without a file mapping (add it to tools/lib.js CODE_FILES):', n.name);
  const pf = PROMPT_FILES[n.name];
  if (pf && n.parameters.messages && n.parameters.messages.messageValues) {
    write(pf, scrub(n.parameters.messages.messageValues[0].message));
    n.parameters.messages.messageValues[0].message = '@file:' + pf;
  }
}
const clean = mapDeep(wf, v => {
  if (typeof v === 'number' && VALUE_KEYS.some(k => cfg[k] === v)) return '<' + VALUE_KEYS.find(k => cfg[k] === v) + '>';
  return typeof v === 'string' ? scrub(v) : v;
});
write(TEMPLATES[kind], JSON.stringify(clean, null, 2) + '\n');
console.log('wrote', TEMPLATES[kind], 'and', Object.keys(written).length, 'code files');
require('child_process').execFileSync(process.execPath, [__dirname + '/check-leaks.js', '--config', arg('config')], { stdio: 'inherit' });
