import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { cancelarAvisos, programarAvisos, type Item, type Notificador } from './recordatorios';
import { notificadorLocal } from './notificaciones';

const KEY = 'tf:citas';
type Nuevo = Pick<Item, 'tipo' | 'titulo' | 'fecha'>;
type Ctx = {
  items: Item[];
  anadir: (n: Nuevo) => Promise<Item>;
  quitar: (id: string) => Promise<void>;
  actualizar: (id: string, parcial: Partial<Item>) => void;
  borrarTodo: () => Promise<void>;
};
const C = createContext<Ctx>({ items: [], anadir: async () => { throw new Error('sin proveedor'); }, quitar: async () => {}, actualizar: () => {}, borrarTodo: async () => {} });

export function CitasProvider({ children, notificador = notificadorLocal }: { children: ReactNode; notificador?: Notificador }) {
  const [items, setItems] = useState<Item[]>([]);
  const ref = useRef<Item[]>([]);
  const poner = useCallback((x: Item[]) => {
    ref.current = x;
    setItems(x);
    AsyncStorage.setItem(KEY, JSON.stringify(x)).catch(() => {}); // solo en el dispositivo
  }, []);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v) { ref.current = JSON.parse(v); setItems(ref.current); } }).catch(() => {});
  }, []);

  const anadir = useCallback(async (n: Nuevo) => {
    const notifIds = await programarAvisos(n, notificador).catch(() => []);
    const item: Item = { ...n, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, notifIds };
    poner([...ref.current, item].sort((a, b) => a.fecha.localeCompare(b.fecha)));
    return item;
  }, [notificador, poner]);

  const quitar = useCallback(async (id: string) => {
    const it = ref.current.find((x) => x.id === id);
    if (it) await cancelarAvisos(it.notifIds, notificador).catch(() => {});
    poner(ref.current.filter((x) => x.id !== id));
  }, [notificador, poner]);

  const actualizar = useCallback((id: string, p: Partial<Item>) => poner(ref.current.map((x) => (x.id === id ? { ...x, ...p } : x))), [poner]);

  const borrarTodo = useCallback(async () => {
    for (const it of ref.current) await cancelarAvisos(it.notifIds, notificador).catch(() => {});
    poner([]);
  }, [notificador, poner]);

  return <C.Provider value={{ items, anadir, quitar, actualizar, borrarTodo }}>{children}</C.Provider>;
}
export const useCitas = () => useContext(C);
