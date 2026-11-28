#!/usr/bin/env node
/**
 * Genera web/contenido.json a partir de src/content (para publicarlo en GitHub Pages).
 * Convención de archivos: <id>.<idioma>.json
 *   estatal/<id>.es.json              → trámite
 *   ccaa/<ccaa>/<id>.es.json          → bloque autonómico
 *   municipios/<municipio>/<id>.es.json → bloque municipal
 *   glosario.<idioma>.json            → glosario
 *   Los archivos en otro idioma (p. ej. estatal/padron.en.json) son traducciones parciales.
 */
const fs = require('fs');
const path = require('path');

const RAIZ = path.join(__dirname, '..', 'src', 'content');
const leer = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const archivos = (dir) => (fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : []);

function construir(fecha = new Date().toISOString()) {
  const out = { version: 1, actualizado: fecha, tramites: [], bloques: {}, glosario: {}, traducciones: {} };
  const traduccion = (lng, clave, datos) => ((out.traducciones[lng] ??= {})[clave] = datos);

  for (const f of archivos(path.join(RAIZ, 'estatal'))) {
    const [id, lng] = f.replace('.json', '').split('.');
    const datos = leer(path.join(RAIZ, 'estatal', f));
    if (lng === 'es') out.tramites.push(datos); else traduccion(lng, id, datos);
  }
  for (const [grupo, prefijo] of [['ccaa', 'ccaa'], ['municipios', 'municipios']]) {
    const base = path.join(RAIZ, grupo);
    if (!fs.existsSync(base)) continue;
    for (const lugar of fs.readdirSync(base)) {
      for (const f of archivos(path.join(base, lugar))) {
        const [id, lng] = f.replace('.json', '').split('.');
        const clave = `${prefijo}/${lugar}`;
        const datos = leer(path.join(base, lugar, f));
        if (lng === 'es') (out.bloques[clave] ??= {})[id] = datos; else traduccion(lng, `${clave}/${id}`, datos);
      }
    }
  }
  for (const f of archivos(RAIZ).filter((x) => x.startsWith('glosario.'))) out.glosario[f.split('.')[1]] = leer(path.join(RAIZ, f));
  return out;
}

if (require.main === module) {
  const salida = path.join(__dirname, '..', 'web', 'contenido.json');
  fs.mkdirSync(path.dirname(salida), { recursive: true });
  fs.writeFileSync(salida, JSON.stringify(construir()));
  console.log('Escrito', salida);
}
module.exports = { construir };
