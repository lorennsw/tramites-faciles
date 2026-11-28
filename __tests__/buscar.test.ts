import { buscar } from '../src/lib/buscar';

it('ignora tildes y mayúsculas', () => {
  expect(buscar('PADRON').some((r) => r.tipo === 'tramite' && r.id === 'padron')).toBe(true);
});
it('encuentra términos del glosario', () => {
  expect(buscar('CIP').some((r) => r.tipo === 'glosario' && r.titulo === 'CIP')).toBe(true);
});
it('consultas muy cortas no devuelven nada', () => expect(buscar('a')).toEqual([]));
