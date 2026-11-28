import { PROGRESO_VACIO, docKey, estadoDe, hechos, setEstado, textoChecklist, toggleDoc } from '../src/lib/progreso';

it('estado por defecto pendiente y cambios sin mutar', () => {
  expect(estadoDe(PROGRESO_VACIO, 'padron')).toBe('pendiente');
  const p = setEstado(PROGRESO_VACIO, 'padron', 'hecho');
  expect(estadoDe(p, 'padron')).toBe('hecho');
  expect(PROGRESO_VACIO.estado).toEqual({});
});
it('cuenta los hechos de la ruta', () => {
  let p = setEstado(PROGRESO_VACIO, 'padron', 'hecho');
  p = setEstado(p, 'tie', 'en_curso');
  expect(hechos(p, ['padron', 'tie', 'tsi'])).toEqual({ hechos: 1, total: 3 });
});
it('marca y desmarca documentos', () => {
  const k = docKey('padron', 'base', 0);
  const p = toggleDoc(PROGRESO_VACIO, k);
  expect(p.docs[k]).toBe(true);
  expect(toggleDoc(p, k).docs[k]).toBe(false);
});
it('texto de la checklist', () => {
  const t = textoChecklist('Padrón', [{ items: [{ texto: 'Pasaporte', marcado: true }, { texto: 'Contrato', marcado: false }] }]);
  expect(t).toBe('Padrón\n[x] Pasaporte\n[ ] Contrato');
});
