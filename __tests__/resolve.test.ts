import { resolver } from '../src/lib/resolve';

describe('bloque según comunidad y municipio', () => {
  it('Barcelona: padrón con bloque de Cataluña y de Barcelona', () => {
    const r = resolver('padron', { ccaa: 'cataluna', municipio: 'barcelona' })!;
    expect(r.bloques.map((b) => b.ambito)).toEqual(['ccaa', 'municipio']);
    expect(r.comunidadNoDisponible).toBe(false);
  });
  it('otro municipio catalán: solo bloque de Cataluña', () => {
    const r = resolver('padron', { ccaa: 'cataluna', municipio: 'otro-cataluna' })!;
    expect(r.bloques.map((b) => b.ambito)).toEqual(['ccaa']);
  });
  it('comunidad no disponible: sin bloques y con aviso si el trámite es autonómico', () => {
    const r = resolver('tsi', { ccaa: 'madrid' })!;
    expect(r.bloques).toHaveLength(0);
    expect(r.comunidadNoDisponible).toBe(true);
  });
  it('trámite estatal: nunca avisa', () => {
    expect(resolver('nie-ue', { ccaa: 'madrid' })!.comunidadNoDisponible).toBe(false);
  });
  it('trámite desconocido', () => expect(resolver('x', {})).toBeUndefined());
});
