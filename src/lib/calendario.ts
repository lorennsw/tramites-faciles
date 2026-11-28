import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';
import type { Item } from './recordatorios';

/** Pide permiso solo cuando la persona pulsa «Añadir al calendario». Devuelve el id del evento. */
export async function anadirAlCalendario(item: Item): Promise<string> {
  const permiso = await Calendar.requestCalendarPermissionsAsync();
  if (!permiso.granted) throw new Error('permiso');
  const cals = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
  const cal = Platform.OS === 'ios' ? await Calendar.getDefaultCalendarAsync() : cals.find((c) => c.allowsModifications);
  if (!cal) throw new Error('sin-calendario');
  const inicio = new Date(item.fecha);
  const fin = new Date(inicio.getTime() + (item.tipo === 'cita' ? 60 : 24 * 60) * 60 * 1000);
  return Calendar.createEventAsync(cal.id, {
    title: item.titulo,
    startDate: inicio,
    endDate: fin,
    allDay: item.tipo === 'documento',
    notes: 'Añadido desde Trámites Fáciles',
  });
}
