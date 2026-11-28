#!/usr/bin/env node
/** Genera src/content/licencias.json con las librerías directas de package.json y su licencia. */
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const pkg = require(path.join(raiz, 'package.json'));
const lista = Object.keys(pkg.dependencies).sort().map((n) => {
  let licencia = 'ver paquete';
  try { const p = require(path.join(raiz, 'node_modules', n, 'package.json')); licencia = typeof p.license === 'string' ? p.license : p.license?.type ?? licencia; } catch {}
  return { nombre: n, licencia };
});
fs.writeFileSync(path.join(raiz, 'src', 'content', 'licencias.json'), JSON.stringify(lista, null, 2));
console.log(`${lista.length} librerías`);
