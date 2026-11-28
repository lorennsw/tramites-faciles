import { INCLUIDO, type Contenido } from './contenido';
import type { Bloque, Tramite } from './types';
import { getComunidad } from './territorio';

export type Motivo = 'estudiar' | 'trabajar' | 'familia' | 'otro';
export type Perfil = { ue?: boolean; motivo?: Motivo; ccaa?: string; municipio?: string };
export type Resuelto = {
  tramite: Tramite;
  bloques: { ambito: 'ccaa' | 'municipio'; bloque: Bloque }[];
  /** true si el trámite depende de la comunidad y la elegida aún no está disponible */
  comunidadNoDisponible: boolean;
  /** false si el idioma pedido no tiene traducción y se muestra el español */
  traducido: boolean;
};

export function resolver(id: string, perfil: Perfil, c: Contenido = INCLUIDO, lang = 'es'): Resuelto | undefined {
  const base = c.tramites.find((t) => t.id === id);
  if (!base) return undefined;
  const tr = lang === 'es' ? undefined : c.traducciones[lang];
  const tradT = tr?.[id] as Partial<Tramite> | undefined;
  const tramite = { ...base, ...tradT } as Tramite;
  let traducido = lang === 'es' || !!tradT;

  const com = getComunidad(perfil.ccaa);
  const bloques: Resuelto['bloques'] = [];
  const poner = (ambito: 'ccaa' | 'municipio', clave: string, b?: Bloque) => {
    if (!b) return;
    const tb = tr?.[`${clave}/${id}`] as Partial<Bloque> | undefined;
    if (lang !== 'es' && !tb) traducido = false;
    bloques.push({ ambito, bloque: { ...b, ...tb } as Bloque });
  };
  if (com?.disponible) {
    poner('ccaa', `ccaa/${com.id}`, c.bloques[`ccaa/${com.id}`]?.[id]);
    if (perfil.municipio) poner('municipio', `municipios/${perfil.municipio}`, c.bloques[`municipios/${perfil.municipio}`]?.[id]);
  }
  const comunidadNoDisponible = tramite.nivel !== 'estatal' && !!perfil.ccaa && !com?.disponible;
  return { tramite, bloques, comunidadNoDisponible, traducido };
}
