import i18n from 'i18next';
import { I18nManager } from 'react-native';
import { IDIOMAS, RECURSOS, aplicarDireccion, esRTL, idiomaDelMovil } from '../src/i18n';

const claves = (o: object, pre = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? claves(v, `${pre}${k}.`) : [`${pre}${k}`]));

describe('traducciones', () => {
  it('es, en y ca tienen exactamente las mismas claves', () => {
    const es = claves(RECURSOS.es.translation).sort();
    expect(claves(RECURSOS.en.translation).sort()).toEqual(es);
    expect(claves(RECURSOS.ca.translation).sort()).toEqual(es);
  });
  it('conservan las variables {{...}} de cada texto', () => {
    const vars = (s: string) => (s.match(/\{\{\w+\}\}/g) ?? []).sort().join();
    const plano = (o: object): Record<string, string> => Object.fromEntries(claves(o).map((k) => [k, k.split('.').reduce((a: any, p) => a[p], o) as string]));
    const es = plano(RECURSOS.es.translation);
    for (const lng of ['en', 'ca'] as const) {
      const x = plano(RECURSOS[lng].translation);
      for (const k of Object.keys(es)) expect(`${lng}:${k}:${vars(x[k])}`).toBe(`${lng}:${k}:${vars(es[k])}`);
    }
  });
  it('carga cada idioma y usa el español si falta una clave', async () => {
    await i18n.init({ resources: { ...RECURSOS, xx: { translation: { solo: 'x' } } }, lng: 'en', fallbackLng: 'es', interpolation: { escapeValue: false } });
    expect(i18n.t('tabs.mas')).toBe('More');
    await i18n.changeLanguage('ca');
    expect(i18n.t('tabs.mas')).toBe('Més');
    await i18n.changeLanguage('xx');
    expect(i18n.t('tabs.mas')).toBe('Más'); // cae al español
    expect(i18n.t('solo')).toBe('x');
  });
  it('interpola variables', async () => {
    await i18n.changeLanguage('en');
    expect(i18n.t('inicio.hechos', { n: 1, total: 3 })).toBe('1 of 3 done');
  });
  it('elige el idioma del móvil o español', () => {
    expect(idiomaDelMovil(['fr', 'ca-ES'])).toBe('ca');
    expect(idiomaDelMovil(['de'])).toBe('es');
    expect(IDIOMAS).toEqual(['es', 'en', 'ca']);
  });
});

describe('derecha a izquierda (árabe, urdu…)', () => {
  it('detecta idiomas RTL', () => {
    for (const l of ['ar', 'ur', 'ar-EG']) expect(esRTL(l)).toBe(true);
    for (const l of ['es', 'en', 'ca']) expect(esRTL(l)).toBe(false);
  });
  it('un idioma RTL se carga y activa la inversión del diseño (pide reinicio)', async () => {
    const allow = jest.spyOn(I18nManager, 'allowRTL');
    const force = jest.spyOn(I18nManager, 'forceRTL');
    await i18n.init({ resources: { ...RECURSOS, ar: { translation: { tabs: { mas: 'المزيد' } } } }, lng: 'ar', fallbackLng: 'es', interpolation: { escapeValue: false } });
    await i18n.changeLanguage('ar');
    expect(i18n.t('tabs.mas')).toBe('المزيد');
    expect(i18n.t('tabs.inicio')).toBe('Inicio'); // clave sin traducir → español
    const reiniciar = aplicarDireccion('ar');
    expect(allow).toHaveBeenCalledWith(true);
    expect(force).toHaveBeenCalledWith(true);
    expect(reiniciar).toBe(true);
  });
});
