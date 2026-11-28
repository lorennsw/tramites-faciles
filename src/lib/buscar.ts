import { GLOSARIO, TRAMITES } from '../content';

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export type Resultado = { tipo: 'tramite'; id: string; titulo: string; texto: string } | { tipo: 'glosario'; titulo: string; texto: string };

export function buscar(consulta: string): Resultado[] {
  const q = norm(consulta.trim());
  if (q.length < 2) return [];
  const t: Resultado[] = TRAMITES.filter((x) => norm(`${x.titulo} ${x.resumen}`).includes(q)).map((x) => ({ tipo: 'tramite', id: x.id, titulo: x.titulo, texto: x.resumen }));
  const g: Resultado[] = GLOSARIO.filter((x) => norm(`${x.termino} ${x.def}`).includes(q)).map((x) => ({ tipo: 'glosario', titulo: x.termino, texto: x.def }));
  return [...t, ...g];
}
