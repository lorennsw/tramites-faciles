export type TipoItem = 'cita' | 'documento';
export type Item = {
  id: string;
  tipo: TipoItem;
  titulo: string;
  fecha: string; // ISO
  notifIds: string[];
  eventoCalendario?: string;
};
import i18n from '../i18n/instancia';

export type Aviso = { fecha: Date; titulo: string; cuerpo: string };

const HORA_AVISO = 9; // 09:00 hora local

function aLas9(d: Date): Date {
  const x = new Date(d);
  x.setHours(HORA_AVISO, 0, 0, 0);
  return x;
}

/** Avisos futuros de un elemento: cita → día antes; documento → 60 días antes de caducar. */
export function calcularAvisos(item: Pick<Item, 'tipo' | 'titulo' | 'fecha'>, ahora: Date = new Date()): Aviso[] {
  const f = new Date(item.fecha);
  const dias = item.tipo === 'cita' ? 1 : 60;
  const d = new Date(f);
  d.setDate(d.getDate() - dias);
  const fecha = aLas9(d);
  if (fecha.getTime() <= ahora.getTime()) return [];
  const cita = item.tipo === 'cita';
  return [{ fecha, titulo: i18n.t(cita ? 'citas.avisoCita' : 'citas.avisoDoc'), cuerpo: i18n.t(cita ? 'citas.avisoCitaCuerpo' : 'citas.avisoDocCuerpo', { titulo: item.titulo }) }];
}

export type Notificador = {
  programar: (a: Aviso) => Promise<string>;
  cancelar: (id: string) => Promise<void>;
};

export async function programarAvisos(item: Pick<Item, 'tipo' | 'titulo' | 'fecha'>, n: Notificador, ahora?: Date): Promise<string[]> {
  const ids: string[] = [];
  for (const a of calcularAvisos(item, ahora)) ids.push(await n.programar(a));
  return ids;
}

export async function cancelarAvisos(ids: string[], n: Notificador): Promise<void> {
  for (const id of ids) await n.cancelar(id);
}
