import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Perfil } from './resolve';

const KEY = 'tf:perfil';
type Ctx = { perfil: Perfil; cargado: boolean; guardar: (p: Perfil) => Promise<void>; reiniciar: () => void };
const C = createContext<Ctx>({ perfil: {}, cargado: false, guardar: async () => {}, reiniciar: () => {} });

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [perfil, setPerfil] = useState<Perfil>({});
  const [cargado, setCargado] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v && setPerfil(JSON.parse(v)))
      .catch(() => {})
      .finally(() => setCargado(true));
  }, []);
  const guardar = useCallback(async (p: Perfil) => {
    setPerfil(p);
    await AsyncStorage.setItem(KEY, JSON.stringify(p)); // solo en el dispositivo
  }, []);
  return <C.Provider value={{ perfil, cargado, guardar, reiniciar: () => setPerfil({}) }}>{children}</C.Provider>;
}
export const usePerfil = () => useContext(C);
