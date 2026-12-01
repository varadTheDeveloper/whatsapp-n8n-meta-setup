#!/usr/bin/env node
// Builds the n8n "Brain" Code node from its 3 source parts.
//   node build.js            -> v4 (live)      : code/src/*      -> code/brain.js
//   node build.js ../v5-rent-wip               : <dir>/src/*     -> <dir>/brain.js
// Paste the output file into the Brain node (or deploy it via the n8n REST API, see README).
const fs = require('fs');
const path = require('path');

const dir = path.resolve(__dirname, process.argv[2] || 'code');
const srcDir = path.join(dir, 'src');
const out = path.join(dir, 'brain.js');
const parts = ['head.js', 'templates.js', 'tail.js'].map(f => fs.readFileSync(path.join(srcDir, f), 'utf8'));
const code = parts.join('');
new Function('$', '$input', code); // syntax check (n8n Code nodes run as a function body)
fs.writeFileSync(out, code);
console.log('built', path.relative(process.cwd(), out), code.length, 'chars');
