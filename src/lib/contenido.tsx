import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { BLOQUES, GLOSARIO, TRAMITES, TRADUCCIONES } from '../content';
import type { Bloque, Tramite } from './types';

export type Glosario = { termino: string; def: string };
export type Contenido = {
  version: number;
  actualizado?: string;
  tramites: Tramite[];
  bloques: Record<string, Record<string, Bloque>>;
  glosario: Record<string, Glosario[]>;
  /** Traducciones parciales: idioma → clave (`id` o `ambito/id`) → campos traducidos. */
  traducciones: Record<string, Record<string, Record<string, unknown>>>;
};

export const VERSION_CONTENIDO = 1;

export const INCLUIDO: Contenido = {
  version: VERSION_CONTENIDO,
  tramites: TRAMITES,
  bloques: BLOQUES,
  glosario: GLOSARIO,
  traducciones: TRADUCCIONES,
};

const esObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const str = (x: unknown) => typeof x === 'string' && x.length > 0;
const arr = (x: unknown) => Array.isArray(x);

export const esTramite = (x: unknown): x is Tramite =>
  esObj(x) && str(x.id) && str(x.titulo) && str(x.resumen) && str(x.quien) && ['estatal', 'autonomico', 'municipal'].includes(x.nivel as string) &&
  arr(x.requisitos) && arr(x.documentos) && arr(x.pasos) && arr(x.errores) && arr(x.fuentes) && arr(x.pendiente) && arr(x.relacionados);
export const esBloque = (x: unknown): x is Bloque => esObj(x) && str(x.titulo) && arr(x.fuentes) && str(x.revisado);
const esGlosario = (x: unknown): x is Glosario => esObj(x) && str(x.termino) && str(x.def);

/**
 * Combina el contenido incluido con el descargado. Lo descargado gana por trámite/bloque/idioma;
 * lo que no sea válido se ignora y se queda lo incluido. Nunca lanza.
 */
export function combinar(base: Contenido, remoto: unknown): Contenido {
  if (!esObj(remoto) || remoto.version !== VERSION_CONTENIDO) return base;
  const tramites = new Map(base.tramites.map((t) => [t.id, t]));
  if (arr(remoto.tramites)) for (const t of remoto.tramites as unknown[]) if (esTramite(t)) tramites.set(t.id, t);

  const bloques: Contenido['bloques'] = Object.fromEntries(Object.entries(base.bloques).map(([k, v]) => [k, { ...v }]));
  if (esObj(remoto.bloques)) {
    for (const [ambito, porId] of Object.entries(remoto.bloques)) {
      if (!esObj(porId)) continue;
      for (const [id, b] of Object.entries(porId)) if (esBloque(b)) (bloques[ambito] ??= {})[id] = b;
    }
  }

  const glosario = { ...base.glosario };
  if (esObj(remoto.glosario)) {
    for (const [lng, lista] of Object.entries(remoto.glosario)) {
      if (arr(lista) && (lista as unknown[]).length && (lista as unknown[]).every(esGlosario)) glosario[lng] = lista as Glosario[];
    }
  }

  const traducciones: Contenido['traducciones'] = Object.fromEntries(Object.entries(base.traducciones).map(([k, v]) => [k, { ...v }]));
  if (esObj(remoto.traducciones)) {
    for (const [lng, claves] of Object.entries(remoto.traducciones)) {
      if (!esObj(claves)) continue;
      for (const [k, v] of Object.entries(claves)) if (esObj(v)) (traducciones[lng] ??= {})[k] = v;
    }
  }

  return { version: VERSION_CONTENIDO, actualizado: str(remoto.actualizado) ? (remoto.actualizado as string) : base.actualizado, tramites: [...tramites.values()], bloques, glosario, traducciones };
}

// --- Descarga ---------------------------------------------------------------
const KEY = 'tf:contenido';
export const urlContenido = (): string => ((Constants.expoConfig?.extra as { contenidoUrl?: string } | undefined)?.contenidoUrl ?? '').trim();

export async function descargar(url: string, fetchFn: typeof fetch = fetch, ms = 8000): Promise<unknown> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetchFn(url, { signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(timer);
  }
}

type Estado = 'idle' | 'cargando' | 'ok' | 'error' | 'sin-url';
type Ctx = { contenido: Contenido; estado: Estado; actualizar: () => Promise<void> };
const C = createContext<Ctx>({ contenido: INCLUIDO, estado: 'idle', actualizar: async () => {} });

export function ContenidoProvider({ children }: { children: ReactNode }) {
  const [contenido, setContenido] = useState<Contenido>(INCLUIDO);
  const [estado, setEstado] = useState<Estado>('idle');

  const actualizar = useCallback(async () => {
    const url = urlContenido();
    if (!url) { setEstado('sin-url'); return; }
    setEstado('cargando');
    try {
      const remoto = await descargar(url);
      const nuevo = combinar(INCLUIDO, remoto);
      if (nuevo === INCLUIDO) throw new Error('contenido no válido');
      setContenido(nuevo);
      setEstado('ok');
      AsyncStorage.setItem(KEY, JSON.stringify(remoto)).catch(() => {});
    } catch {
      setEstado('error'); // si falla, seguimos con lo que ya hay
    }
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) setContenido(combinar(INCLUIDO, JSON.parse(v))); }).catch(() => {}).finally(() => { actualizar(); });
  }, [actualizar]);

  return <C.Provider value={{ contenido, estado, actualizar }}>{children}</C.Provider>;
}
export const useContenido = () => useContext(C);
