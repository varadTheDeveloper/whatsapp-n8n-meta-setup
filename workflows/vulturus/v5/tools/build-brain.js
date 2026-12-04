#!/usr/bin/env node
// Builds the "Brain" Code node from its 3 source parts: code/src/{head,templates,tail}.js -> code/brain.js
// n8n runs a Code node as a function body with $ / $input, so we syntax-check it that way.
const { read, write } = require('./lib');
const code = ['code/src/head.js', 'code/src/templates.js', 'code/src/tail.js'].map(read).join('');
new Function('$', '$input', code);
write('code/brain.js', code);
console.log('built code/brain.js', code.length, 'chars');
