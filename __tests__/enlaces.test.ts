import { comprobar, recoger } from '../scripts/comprobar-enlaces';
import path from 'path';

it('recoge los enlaces de los contenidos y solo https/http', () => {
  const urls = [...recoger(path.join(__dirname, '..', 'src', 'content'))];
  expect(urls.length).toBeGreaterThan(20);
  expect(urls.every((u) => /^https?:\/\//.test(u))).toBe(true);
});
it('clasifica OK, roto y por revisar', async () => {
  const f = (codigo: number) => (async () => ({ ok: codigo < 400, status: codigo })) as unknown as typeof fetch;
  expect((await comprobar('https://a', f(200))).estado).toBe('OK');
  expect((await comprobar('https://a', f(404))).estado).toBe('ROTO');
  expect((await comprobar('https://a', f(503))).estado).toBe('REVISAR');
  expect((await comprobar('https://a', (async () => { throw Object.assign(new Error('x'), { cause: { code: 'ENOTFOUND' } }); }) as unknown as typeof fetch)).estado).toBe('ROTO');
});
