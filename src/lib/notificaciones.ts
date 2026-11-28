import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { Notificador } from './recordatorios';

export function configurarNotificaciones() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('recordatorios', { name: 'Recordatorios', importance: Notifications.AndroidImportance.DEFAULT }).catch(() => {});
  }
}

export async function permisoConcedido(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}
export async function pedirPermiso(): Promise<boolean> {
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Notificaciones locales programadas en el propio móvil, sin servidor. */
export const notificadorLocal: Notificador = {
  programar: (a) =>
    Notifications.scheduleNotificationAsync({
      content: { title: a.titulo, body: a.cuerpo },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.fecha, channelId: 'recordatorios' },
    }),
  cancelar: (id) => Notifications.cancelScheduledNotificationAsync(id),
};

export const cancelarTodas = () => Notifications.cancelAllScheduledNotificationsAsync();
