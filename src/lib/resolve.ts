import { BLOQUES, TRAMITES } from '../content';
import type { Bloque, Tramite } from './types';
import { getComunidad } from './territorio';

export type Motivo = 'estudiar' | 'trabajar' | 'familia' | 'otro';
export type Perfil = { ue?: boolean; motivo?: Motivo; ccaa?: string; municipio?: string };
export type Resuelto = {
  tramite: Tramite;
  bloques: { ambito: 'ccaa' | 'municipio'; bloque: Bloque }[];
  /** true si el trámite depende de la comunidad y la elegida aún no está disponible */
  comunidadNoDisponible: boolean;
};

export function resolver(id: string, perfil: Perfil): Resuelto | undefined {
  const tramite = TRAMITES.find((t) => t.id === id);
  if (!tramite) return undefined;
  const com = getComunidad(perfil.ccaa);
  const bloques: Resuelto['bloques'] = [];
  if (com?.disponible) {
    const c = BLOQUES[`ccaa/${com.id}`]?.[id];
    if (c) bloques.push({ ambito: 'ccaa', bloque: c });
    if (perfil.municipio) {
      const m = BLOQUES[`municipios/${perfil.municipio}`]?.[id];
      if (m) bloques.push({ ambito: 'municipio', bloque: m });
    }
  }
  const comunidadNoDisponible = tramite.nivel !== 'estatal' && !!perfil.ccaa && !com?.disponible;
  return { tramite, bloques, comunidadNoDisponible };
}
