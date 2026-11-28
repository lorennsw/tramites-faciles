import type { Bloque, Tramite } from '../lib/types';

import padron from './estatal/padron.es.json';
import nieUe from './estatal/nie-ue.es.json';
import tie from './estatal/tie.es.json';
import tsi from './estatal/tsi.es.json';
import segSocial from './estatal/seguridad-social.es.json';
import banco from './estatal/banco.es.json';
import clave from './estatal/clave.es.json';
import soc from './estatal/soc.es.json';
import dgt from './estatal/dgt-canje.es.json';
import huellas from './estatal/huellas-tie.es.json';
import orientacion from './estatal/orientacion.es.json';
import glosarioEs from './glosario.es.json';
import glosarioEn from './glosario.en.json';
import glosarioCa from './glosario.ca.json';
import cataSoc from './ccaa/cataluna/soc.es.json';
import bcnOrientacion from './municipios/barcelona/orientacion.es.json';
import cataPadron from './ccaa/cataluna/padron.es.json';
import cataTsi from './ccaa/cataluna/tsi.es.json';
import bcnPadron from './municipios/barcelona/padron.es.json';

export const TRAMITES = [padron, nieUe, tie, huellas, segSocial, tsi, banco, clave, soc, dgt, orientacion] as Tramite[];
export const GLOSARIO = { es: glosarioEs, en: glosarioEn, ca: glosarioCa } as Record<string, { termino: string; def: string }[]>;

// Traducciones del contenido (ver README). Clave: id del trámite o 'ccaa/<id>/<trámite>' / 'municipios/<id>/<trámite>'.
// Lo que no esté aquí se muestra en español con un aviso.
export const TRADUCCIONES: Record<string, Record<string, Record<string, unknown>>> = { en: {}, ca: {} };

// Bloques por ámbito y trámite. Clave: 'ccaa/<id>' o 'municipios/<id>'.
export const BLOQUES: Record<string, Record<string, Bloque>> = {
  'ccaa/cataluna': { padron: cataPadron, tsi: cataTsi, soc: cataSoc } as Record<string, Bloque>,
  'municipios/barcelona': { padron: bcnPadron, orientacion: bcnOrientacion } as Record<string, Bloque>,
};
