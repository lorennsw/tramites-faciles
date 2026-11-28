import { INCLUIDO, combinar, descargar } from '../src/lib/contenido';
import { resolver } from '../src/lib/resolve';
import { buscar } from '../src/lib/buscar';
import { construir } from '../scripts/build-contenido';

const tramiteValido = (id: string, titulo = 'Nuevo') => ({ ...INCLUIDO.tramites[0], id, titulo });

describe('combinar contenido incluido y descargado', () => {
  it('sin datos válidos devuelve lo incluido', () => {
    expect(combinar(INCLUIDO, null)).toBe(INCLUIDO);
    expect(combinar(INCLUIDO, { version: 99 })).toBe(INCLUIDO);
    expect(combinar(INCLUIDO, 'basura')).toBe(INCLUIDO);
  });
  it('lo descargado sustituye o añade trámites por id', () => {
    const r = combinar(INCLUIDO, { version: 1, actualizado: '2027-01-01T00:00:00Z', tramites: [tramiteValido('padron', 'Padrón actualizado'), tramiteValido('nuevo')] });
    expect(r.tramites.find((t) => t.id === 'padron')!.titulo).toBe('Padrón actualizado');
    expect(r.tramites.some((t) => t.id === 'nuevo')).toBe(true);
    expect(r.tramites.length).toBe(INCLUIDO.tramites.length + 1);
    expect(r.actualizado).toBe('2027-01-01T00:00:00Z');
  });
  it('ignora entradas inválidas y conserva el resto', () => {
    const r = combinar(INCLUIDO, { version: 1, tramites: [{ id: 'roto' }, tramiteValido('padron', 'Bueno')], bloques: { 'ccaa/cataluna': { tsi: { sinTitulo: true } } } });
    expect(r.tramites.some((t) => t.id === 'roto')).toBe(false);
    expect(r.tramites.find((t) => t.id === 'padron')!.titulo).toBe('Bueno');
    expect(r.bloques['ccaa/cataluna'].tsi).toEqual(INCLUIDO.bloques['ccaa/cataluna'].tsi);
  });
  it('no modifica el contenido incluido', () => {
    const antes = JSON.stringify(INCLUIDO);
    combinar(INCLUIDO, { version: 1, tramites: [tramiteValido('padron', 'X')] });
    expect(JSON.stringify(INCLUIDO)).toBe(antes);
  });
  it('un bloque descargado cambia lo que se muestra para Cataluña', () => {
    const bloque = { titulo: 'TSI nueva', fuentes: [], revisado: '2027-01-01' };
    const c = combinar(INCLUIDO, { version: 1, bloques: { 'ccaa/cataluna': { tsi: bloque } } });
    expect(resolver('tsi', { ccaa: 'cataluna' }, c)!.bloques[0].bloque.titulo).toBe('TSI nueva');
  });
  it('traducciones descargadas se aplican; sin ellas se avisa', () => {
    expect(resolver('padron', {}, INCLUIDO, 'en')!.traducido).toBe(false);
    const c = combinar(INCLUIDO, { version: 1, traducciones: { en: { padron: { titulo: 'Registration (padrón)' } } } });
    const r = resolver('padron', {}, c, 'en')!;
    expect(r.traducido).toBe(true);
    expect(r.tramite.titulo).toBe('Registration (padrón)');
    expect(buscar('registration', c, 'en').some((x) => x.tipo === 'tramite')).toBe(true);
  });
  it('glosario por idioma', () => {
    expect(buscar('Primary care', INCLUIDO, 'en').some((x) => x.tipo === 'glosario' && x.titulo === 'CAP')).toBe(true);
    expect(buscar('Centre d', INCLUIDO, 'ca').some((x) => x.tipo === 'glosario' && x.titulo === 'CAP')).toBe(true);
  });
});

describe('descarga', () => {
  it('devuelve el JSON si responde bien', async () => {
    const f = jest.fn(async () => ({ ok: true, json: async () => ({ version: 1 }) })) as unknown as typeof fetch;
    expect(await descargar('https://x', f)).toEqual({ version: 1 });
  });
  it('lanza si falla (la app entonces usa lo incluido)', async () => {
    await expect(descargar('https://x', (async () => ({ ok: false, status: 404 })) as unknown as typeof fetch)).rejects.toThrow('404');
    await expect(descargar('https://x', (async () => { throw new Error('red'); }) as unknown as typeof fetch)).rejects.toThrow('red');
  });
});

describe('script de contenidos', () => {
  it('coincide con el contenido incluido en la app (detecta archivos sin importar en content/index.ts)', () => {
    const web = construir('2026-01-01T00:00:00Z');
    expect(web.tramites.map((t: { id: string }) => t.id).sort()).toEqual(INCLUIDO.tramites.map((t) => t.id).sort());
    for (const [k, v] of Object.entries(INCLUIDO.bloques)) expect(Object.keys((web.bloques as Record<string, object>)[k]).sort()).toEqual(Object.keys(v).sort());
    expect(Object.keys(web.glosario).sort()).toEqual(Object.keys(INCLUIDO.glosario).sort());
  });
  it('el JSON generado pasa la validación de la app', () => {
    const r = combinar(INCLUIDO, JSON.parse(JSON.stringify(construir())));
    expect(r.tramites.length).toBe(INCLUIDO.tramites.length);
  });
});
