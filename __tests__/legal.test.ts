import legal from '../src/content/legal.es.json';

const texto = (id: keyof typeof legal) => JSON.stringify(legal[id]);

it('aviso legal: titular, NIF, domicilio, correo y no oficial', () => {
  const t = texto('aviso-legal');
  for (const w of ['NIF', 'Domicilio', 'lorennsw@gmail.com', 'sin relación con ninguna administración pública', 'gratuita']) expect(t).toContain(w);
});
it('privacidad: dispositivo, proveedores, derechos y AEPD', () => {
  const t = texto('privacidad');
  for (const w of ['solo en tu móvil', 'GitHub', 'Expo', 'OpenStreetMap', 'aepd.es', 'cookies']) expect(t.toLowerCase()).toContain(w.toLowerCase());
});
it('términos: no asesoramiento legal y ley española', () => {
  const t = texto('terminos');
  expect(t.toLowerCase()).toContain('no es asesoramiento legal');
  expect(t).toContain('ley española');
});
it('accesibilidad: WCAG 2.1 AA y contacto, sin afirmar un cumplimiento total', () => {
  const t = texto('accesibilidad');
  expect(t).toContain('WCAG 2.1');
  expect(t).toContain('lorennsw@gmail.com');
  expect(t).toContain('sin auditoría externa');
});
