import { perfilCompleto, rutaPara } from '../src/lib/ruta';
import type { Perfil } from '../src/lib/resolve';

describe('perfilCompleto', () => {
  it('pide municipio solo si la comunidad está disponible', () => {
    expect(perfilCompleto({ ue: true, motivo: 'estudiar', ccaa: 'cataluna' })).toBe(false);
    expect(perfilCompleto({ ue: true, motivo: 'estudiar', ccaa: 'cataluna', municipio: 'barcelona' })).toBe(true);
    expect(perfilCompleto({ ue: false, motivo: 'trabajar', ccaa: 'madrid' })).toBe(true);
  });
  it('falta información', () => {
    expect(perfilCompleto({})).toBe(false);
    expect(perfilCompleto({ ue: true, ccaa: 'madrid' })).toBe(false);
  });
});

describe('rutaPara: todas las combinaciones', () => {
  const motivos = ['estudiar', 'trabajar', 'familia', 'otro'] as const;
  for (const ue of [true, false]) {
    for (const motivo of motivos) {
      for (const ccaa of ['cataluna', 'madrid']) {
        it(`ue=${ue} motivo=${motivo} ccaa=${ccaa}`, () => {
          const r = rutaPara({ ue, motivo, ccaa } as Perfil);
          expect(r[0]).toBe('padron');
          expect(r[1]).toBe(ue ? 'nie-ue' : 'tie');
          expect(r).toEqual(expect.arrayContaining(['seguridad-social', 'tsi', 'banco']));
          expect(r.includes('soc')).toBe(motivo === 'trabajar' && ccaa === 'cataluna');
          expect(r.indexOf('padron')).toBeLessThan(r.indexOf('tsi'));
        });
      }
    }
  }
});
