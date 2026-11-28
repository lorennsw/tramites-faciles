import AsyncStorage from '@react-native-async-storage/async-storage';
import { borrarDatos, exportarDatos } from '../src/lib/datos';
import { CitasProvider, useCitas } from '../src/lib/citas';
import { act, render } from '@testing-library/react-native';
import i18n from 'i18next';
import { RECURSOS } from '../src/i18n';
import type { Notificador } from '../src/lib/recordatorios';
import type { Item } from '../src/lib/recordatorios';

beforeEach(async () => { await AsyncStorage.clear(); });

it('exporta en JSON solo los datos de la persona', async () => {
  await AsyncStorage.setItem('tf:perfil', JSON.stringify({ ue: true }));
  await AsyncStorage.setItem('tf:citas', JSON.stringify([{ id: '1' }]));
  await AsyncStorage.setItem('tf:contenido', '{"grande":true}'); // caché pública: no se exporta
  const j = JSON.parse(await exportarDatos(new Date('2026-01-01T00:00:00Z')));
  expect(j.datos.perfil).toEqual({ ue: true });
  expect(j.datos.citas).toEqual([{ id: '1' }]);
  expect(j.datos.contenido).toBeUndefined();
  expect(j.exportado).toBe('2026-01-01T00:00:00.000Z');
});

it('borrar todo elimina las claves y cancela las notificaciones', async () => {
  await AsyncStorage.multiSet([['tf:perfil', '{}'], ['tf:progreso', '{}'], ['tf:citas', '[]'], ['tf:contenido', '{}'], ['otra', 'x']]);
  const cancelar = jest.fn(async () => {});
  await borrarDatos(cancelar);
  expect(cancelar).toHaveBeenCalled();
  expect([...(await AsyncStorage.getAllKeys())].sort()).toEqual(['otra']);
});

it('borrarTodo de citas cancela cada recordatorio programado', async () => {
  await i18n.init({ resources: RECURSOS, lng: 'es', fallbackLng: 'es', interpolation: { escapeValue: false } });
  const canceladas: string[] = [];
  const n: Notificador = { programar: async () => `id${canceladas.length + Math.random()}`, cancelar: async (id) => { canceladas.push(id); } };
  let api!: ReturnType<typeof useCitas>;
  const Capturar = () => { api = useCitas(); return null; };
  await render(<CitasProvider notificador={n}><Capturar /></CitasProvider>);
  const futuro = new Date(Date.now() + 30 * 864e5).toISOString();
  let it!: Item;
  await act(async () => { it = await api.anadir({ tipo: 'cita', titulo: 'Huellas', fecha: futuro }); });
  expect(it.notifIds.length).toBe(1);
  await act(async () => { await api.borrarTodo(); });
  expect(canceladas).toEqual(it.notifIds);
  expect(api.items).toEqual([]);
});
