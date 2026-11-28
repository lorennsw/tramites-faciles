import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { PROGRESO_VACIO, setEstado, toggleDoc, type Estado, type Progreso } from './progreso';

const KEY = 'tf:progreso';
type Ctx = { progreso: Progreso; cambiarEstado: (id: string, e: Estado) => void; marcarDoc: (key: string) => void; reiniciar: () => void };
const C = createContext<Ctx>({ progreso: PROGRESO_VACIO, cambiarEstado: () => {}, marcarDoc: () => {}, reiniciar: () => {} });

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progreso, setP] = useState<Progreso>(PROGRESO_VACIO);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => v && setP(JSON.parse(v))).catch(() => {});
  }, []);
  const guardar = useCallback((fn: (p: Progreso) => Progreso) => {
    setP((prev) => {
      const next = fn(prev);
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); // solo en el dispositivo
      return next;
    });
  }, []);
  return (
    <C.Provider value={{ progreso, cambiarEstado: (id, e) => guardar((p) => setEstado(p, id, e)), marcarDoc: (k) => guardar((p) => toggleDoc(p, k)), reiniciar: () => setP(PROGRESO_VACIO) }}>
      {children}
    </C.Provider>
  );
}
export const useProgreso = () => useContext(C);
