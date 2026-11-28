import { INCLUIDO, type Contenido } from './contenido';

const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export type Resultado = { tipo: 'tramite'; id: string; titulo: string; texto: string } | { tipo: 'glosario'; titulo: string; texto: string };

export function buscar(consulta: string, c: Contenido = INCLUIDO, lang = 'es'): Resultado[] {
  const q = norm(consulta.trim());
  if (q.length < 2) return [];
  const tr = lang === 'es' ? undefined : c.traducciones[lang];
  const t: Resultado[] = c.tramites
    .map((x) => ({ ...x, ...(tr?.[x.id] as object | undefined) }))
    .filter((x) => norm(`${x.titulo} ${x.resumen}`).includes(q))
    .map((x) => ({ tipo: 'tramite', id: x.id, titulo: x.titulo, texto: x.resumen }));
  const gl = c.glosario[lang] ?? c.glosario.es;
  const g: Resultado[] = gl.filter((x) => norm(`${x.termino} ${x.def}`).includes(q)).map((x) => ({ tipo: 'glosario', titulo: x.termino, texto: x.def }));
  return [...t, ...g];
}
