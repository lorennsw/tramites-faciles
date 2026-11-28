import AsyncStorage from '@react-native-async-storage/async-storage';

export const CLAVE_BIENVENIDA = 'tf:bienvenida';
const CLAVES_USUARIO = ['tf:perfil', 'tf:progreso', 'tf:citas', 'tf:idioma'];

/** JSON con todo lo que la app guarda de la persona. Se comparte con el menú de compartir del sistema. */
export async function exportarDatos(ahora: Date = new Date()): Promise<string> {
  const datos: Record<string, unknown> = {};
  for (const k of CLAVES_USUARIO) {
    const v = await AsyncStorage.getItem(k);
    if (v != null) { try { datos[k.replace('tf:', '')] = JSON.parse(v); } catch { datos[k.replace('tf:', '')] = v; } }
  }
  return JSON.stringify({ app: 'Trámites Fáciles', exportado: ahora.toISOString(), datos }, null, 2);
}

/** Borra todo lo guardado (claves «tf:») y cancela todas las notificaciones programadas. */
export async function borrarDatos(cancelarNotificaciones: () => Promise<void>): Promise<void> {
  await cancelarNotificaciones().catch(() => {});
  const claves = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('tf:'));
  if (claves.length) await AsyncStorage.multiRemove(claves);
}
