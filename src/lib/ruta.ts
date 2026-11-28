import { getComunidad } from './territorio';
import type { Perfil } from './resolve';

/** ¿Ha contestado todo lo necesario? El municipio solo se pide si la comunidad está disponible. */
export function perfilCompleto(p: Perfil): boolean {
  if (p.ue === undefined || !p.motivo || !p.ccaa) return false;
  const com = getComunidad(p.ccaa);
  return com?.disponible ? !!p.municipio : true;
}

/**
 * Orden recomendado. Se basa solo en lo confirmado en fuentes oficiales:
 * - El padrón admite el pasaporte como documento (Barcelona), así que va primero.
 * - Certificado UE (si eres de la UE) o TIE (si no), y después el número de la Seguridad Social.
 * - Banco al final: la cuenta de pago básica pide residencia legal.
 * - La tarjeta sanitaria en Cataluña exige estar empadronado (Gencat), así que va después del padrón.
 * El motivo (estudiar, trabajar…) se guarda para afinar la ruta cuando haya más trámites.
 */
export function rutaPara(p: Perfil): string[] {
  const ruta = ['padron', p.ue ? 'nie-ue' : 'tie', 'seguridad-social', 'tsi', 'banco'];
  // Buscar trabajo: solo si vienes a trabajar y el SOC (Cataluña) está disponible.
  if (p.motivo === 'trabajar' && p.ccaa === 'cataluna') ruta.push('soc');
  return ruta;
}
