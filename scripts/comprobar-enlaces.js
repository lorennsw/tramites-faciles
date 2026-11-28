#!/usr/bin/env node
/**
 * Comprueba que los enlaces oficiales de src/content siguen funcionando.
 * Uso: npm run enlaces        (sale con código 1 si hay enlaces rotos)
 *
 * - ROTO: 404/410, error de DNS o de conexión.
 * - REVISAR: 401/403/405/429/5xx o redirecciones raras. Muchas webs oficiales bloquean a los scripts:
 *   ábrelos a mano antes de darlos por rotos.
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', 'src', 'content');
const URL_RE = /https?:\/\/[^\s"'<>)]+/g;

function recoger(dir, out = new Set()) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) recoger(p, out);
    else if (f.name.endsWith('.json') && !['licencias.json', 'legal.es.json'].includes(f.name)) (fs.readFileSync(p, 'utf8').match(URL_RE) || []).forEach((u) => out.add(u.replace(/[.,;]+$/, '')));
  }
  return out;
}

async function comprobar(url, fetchFn = fetch) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 15000);
  try {
    let r = await fetchFn(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (comprobador de enlaces)' } });
    if (r.status === 405 || r.status === 403) r = await fetchFn(url, { method: 'GET', redirect: 'follow', signal: ctl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (comprobador de enlaces)' } });
    if (r.ok) return { url, estado: 'OK', codigo: r.status };
    if ([404, 410].includes(r.status)) return { url, estado: 'ROTO', codigo: r.status };
    return { url, estado: 'REVISAR', codigo: r.status };
  } catch (e) {
    return { url, estado: 'ROTO', codigo: String(e.cause?.code || e.name || e.message) };
  } finally {
    clearTimeout(t);
  }
}

async function main() {
  const urls = [...recoger(RAIZ)].sort();
  console.log(`Comprobando ${urls.length} enlaces…`);
  const res = [];
  for (let i = 0; i < urls.length; i += 5) res.push(...(await Promise.all(urls.slice(i, i + 5).map((u) => comprobar(u)))));
  for (const r of res.filter((x) => x.estado !== 'OK')) console.log(`${r.estado.padEnd(8)} ${r.codigo}  ${r.url}`);
  const rotos = res.filter((r) => r.estado === 'ROTO').length;
  const revisar = res.filter((r) => r.estado === 'REVISAR').length;
  console.log(`\n${res.length - rotos - revisar} bien, ${revisar} por revisar a mano, ${rotos} rotos.`);
  process.exit(rotos ? 1 : 0);
}

if (require.main === module) main();
module.exports = { recoger, comprobar };
