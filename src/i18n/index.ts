import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import i18n from 'i18next';
import { I18nManager } from 'react-native';
import { initReactI18next } from 'react-i18next';
import ca from './locales/ca.json';
import en from './locales/en.json';
import es from './locales/es.json';

// Para añadir un idioma: crea locales/<código>.json, impórtalo aquí y añádelo a IDIOMAS (ver README).
export const IDIOMAS = ['es', 'en', 'ca'] as const;
export type Idioma = (typeof IDIOMAS)[number];
export const RECURSOS = { es: { translation: es }, en: { translation: en }, ca: { translation: ca } };
export const RTL = ['ar', 'ur', 'fa', 'he'];
export const esRTL = (lng: string) => RTL.includes(lng.split('-')[0]);

const KEY = 'tf:idioma';

export function idiomaDelMovil(codigos: string[] = getLocales().map((l) => l.languageCode ?? '')): Idioma {
  return (codigos.map((c) => c.split('-')[0]).find((c) => (IDIOMAS as readonly string[]).includes(c)) as Idioma) ?? 'es';
}

export async function iniciarI18n(): Promise<void> {
  let lng: string = idiomaDelMovil();
  try { lng = (await AsyncStorage.getItem(KEY)) || lng; } catch {}
  await i18n.use(initReactI18next).init({ resources: RECURSOS, lng, fallbackLng: 'es', interpolation: { escapeValue: false }, returnNull: false });
  aplicarDireccion(lng);
}

/** Devuelve true si hay que reiniciar la app para que cambie la dirección del texto. */
export function aplicarDireccion(lng: string): boolean {
  const rtl = esRTL(lng);
  I18nManager.allowRTL(rtl);
  if (I18nManager.isRTL !== rtl) { I18nManager.forceRTL(rtl); return true; }
  return false;
}

export async function cambiarIdioma(lng: string): Promise<boolean> {
  await i18n.changeLanguage(lng);
  try { await AsyncStorage.setItem(KEY, lng); } catch {}
  return aplicarDireccion(lng);
}

export default i18n;
