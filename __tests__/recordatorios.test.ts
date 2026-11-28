import i18n from 'i18next';
import { RECURSOS } from '../src/i18n';
import { calcularAvisos, cancelarAvisos, programarAvisos, type Notificador } from '../src/lib/recordatorios';

const ahora = new Date(2026, 0, 1, 12, 0);
beforeAll(async () => { await i18n.init({ resources: RECURSOS, lng: 'es', fallbackLng: 'es', interpolation: { escapeValue: false } }); });

describe('calcularAvisos', () => {
  it('cita: día antes a las 9:00', () => {
    const [a] = calcularAvisos({ tipo: 'cita', titulo: 'Huellas', fecha: new Date(2026, 0, 10, 16, 30).toISOString() }, ahora);
    expect(a.fecha).toEqual(new Date(2026, 0, 9, 9, 0));
    expect(a.cuerpo).toContain('Huellas');
  });
  it('documento: 60 días antes', () => {
    const [a] = calcularAvisos({ tipo: 'documento', titulo: 'TIE', fecha: new Date(2026, 5, 1).toISOString() }, ahora);
    expect(a.fecha).toEqual(new Date(2026, 3, 2, 9, 0));
  });
  it('no programa avisos en el pasado', () => {
    expect(calcularAvisos({ tipo: 'cita', titulo: 'x', fecha: new Date(2026, 0, 1, 18, 0).toISOString() }, ahora)).toEqual([]);
    expect(calcularAvisos({ tipo: 'documento', titulo: 'x', fecha: new Date(2026, 1, 1).toISOString() }, ahora)).toEqual([]);
  });
});

describe('programar y cancelar', () => {
  it('programa y cancela con los mismos ids', async () => {
    const programadas: string[] = [];
    const canceladas: string[] = [];
    const n: Notificador = {
      programar: async () => { const id = `n${programadas.length + 1}`; programadas.push(id); return id; },
      cancelar: async (id) => { canceladas.push(id); },
    };
    const ids = await programarAvisos({ tipo: 'cita', titulo: 'x', fecha: new Date(2026, 0, 10, 10).toISOString() }, n, ahora);
    expect(ids).toEqual(['n1']);
    await cancelarAvisos(ids, n);
    expect(canceladas).toEqual(['n1']);
  });
});
