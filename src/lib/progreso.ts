export type Estado = 'pendiente' | 'en_curso' | 'hecho';
export type Progreso = { estado: Record<string, Estado>; docs: Record<string, boolean> };
export const PROGRESO_VACIO: Progreso = { estado: {}, docs: {} };

export const estadoDe = (p: Progreso, id: string): Estado => p.estado[id] ?? 'pendiente';
export const setEstado = (p: Progreso, id: string, e: Estado): Progreso => ({ ...p, estado: { ...p.estado, [id]: e } });

export const docKey = (id: string, ambito: string, i: number) => `${id}:${ambito}:${i}`;
export const toggleDoc = (p: Progreso, key: string): Progreso => ({ ...p, docs: { ...p.docs, [key]: !p.docs[key] } });

export function hechos(p: Progreso, ruta: string[]) {
  return { hechos: ruta.filter((id) => estadoDe(p, id) === 'hecho').length, total: ruta.length };
}

/** Texto para copiar o imprimir. */
export function textoChecklist(titulo: string, grupos: { titulo?: string; items: { texto: string; marcado: boolean }[] }[]): string {
  const lineas = [titulo];
  for (const g of grupos) {
    if (!g.items.length) continue;
    if (g.titulo) lineas.push('', g.titulo);
    for (const it of g.items) lineas.push(`${it.marcado ? '[x]' : '[ ]'} ${it.texto}`);
  }
  return lineas.join('\n');
}
