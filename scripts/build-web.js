#!/usr/bin/env node
/**
 * Genera la web mínima de GitHub Pages en web/: textos legales + contenido.json.
 * Uso: npm run build:web
 */
const fs = require('fs');
const path = require('path');
const { construir } = require('./build-contenido');

const raiz = path.join(__dirname, '..');
const salida = path.join(raiz, 'web');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const linkear = (s) => esc(s).replace(/(https?:\/\/[^\s)]+|www\.[^\s)]+[a-z])/g, (u) => `<a href="${u.startsWith('www') ? 'https://' + u : u}">${u}</a>`).replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');

const pagina = (titulo, cuerpo) => `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)} · Trámites Fáciles</title>
<style>
:root{--bg:#FBF8F3;--text:#1F2933;--sub:#52606D;--link:#2F6F5E}
@media (prefers-color-scheme:dark){:root{--bg:#14181A;--text:#F1F3F4;--sub:#B4BDC3;--link:#7CC4AF}}
body{background:var(--bg);color:var(--text);font:18px/1.6 system-ui,sans-serif;margin:0;padding:16px}
main{max-width:46rem;margin:0 auto}a{color:var(--link)}h1{font-size:1.7rem}h2{margin-top:2rem}.sub{color:var(--sub)}
nav a{display:inline-block;padding:10px 0;margin-right:16px}
</style></head><body><main>
<nav aria-label="Textos legales"><a href="index.html">Inicio</a> <a href="aviso-legal.html">Aviso legal</a> <a href="privacidad.html">Privacidad</a> <a href="terminos.html">Términos</a> <a href="accesibilidad.html">Accesibilidad</a> <a href="fuentes.html">Fuentes y licencias</a></nav>
${cuerpo}
<p class="sub">Trámites Fáciles es una guía informativa y no oficial, sin relación con ninguna administración pública.</p>
</main></body></html>`;

function main() {
  fs.mkdirSync(salida, { recursive: true });
  const legal = require(path.join(raiz, 'src', 'content', 'legal.es.json'));
  for (const [id, d] of Object.entries(legal)) {
    const cuerpo = `<h1>${esc(d.titulo)}</h1><p class="sub">Última actualización: ${esc(d.actualizado)}</p>` +
      d.secciones.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((p) => `<p>${linkear(p)}</p>`).join('')}`).join('');
    fs.writeFileSync(path.join(salida, `${id}.html`), pagina(d.titulo, cuerpo));
  }

  const contenido = construir();
  const fuentes = new Map();
  const anadir = (f) => f && f.url && fuentes.set(f.url, f.titulo);
  contenido.tramites.forEach((t) => (t.fuentes || []).forEach(anadir));
  Object.values(contenido.bloques).forEach((por) => Object.values(por).forEach((b) => (b.fuentes || []).forEach(anadir)));
  const licencias = require(path.join(raiz, 'src', 'content', 'licencias.json'));
  const cuerpoFuentes = `<h1>Fuentes y licencias</h1>
<h2>Fuentes oficiales consultadas</h2><ul>${[...fuentes].map(([u, t]) => `<li><a href="${esc(u)}">${esc(t)}</a></li>`).join('')}</ul>
<h2>Mapa</h2><p>© <a href="https://www.openstreetmap.org/copyright">colaboradores de OpenStreetMap</a>, licencia ODbL.</p>
<h2>Tipografías</h2><p>La app usa la tipografía del sistema de tu móvil.</p>
<h2>Librerías</h2><ul>${licencias.map((l) => `<li>${esc(l.nombre)}: ${esc(l.licencia)}</li>`).join('')}</ul>`;
  fs.writeFileSync(path.join(salida, 'fuentes.html'), pagina('Fuentes y licencias', cuerpoFuentes));

  fs.writeFileSync(path.join(salida, 'index.html'), pagina('Inicio', `<h1>Trámites Fáciles</h1><p>Guía gratuita, informativa y no oficial para personas extranjeras recién llegadas a España.</p><p>Textos legales de la app: aviso legal, política de privacidad, términos de uso, declaración de accesibilidad y fuentes y licencias.</p>`));
  fs.writeFileSync(path.join(salida, 'contenido.json'), JSON.stringify(contenido));
  fs.writeFileSync(path.join(salida, '.nojekyll'), '');
  console.log('Web generada en', salida);
}

if (require.main === module) main();
module.exports = { main };
