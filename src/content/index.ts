import type { Bloque, Tramite } from '../lib/types';

import padron from './estatal/padron.es.json';
import nieUe from './estatal/nie-ue.es.json';
import tie from './estatal/tie.es.json';
import tsi from './estatal/tsi.es.json';
import cataPadron from './ccaa/cataluna/padron.es.json';
import cataTsi from './ccaa/cataluna/tsi.es.json';
import bcnPadron from './municipios/barcelona/padron.es.json';

export const TRAMITES = [padron, nieUe, tie, tsi] as Tramite[];

// Bloques por ámbito y trámite. Clave: 'ccaa/<id>' o 'municipios/<id>'.
export const BLOQUES: Record<string, Record<string, Bloque>> = {
  'ccaa/cataluna': { padron: cataPadron, tsi: cataTsi } as Record<string, Bloque>,
  'municipios/barcelona': { padron: bcnPadron } as Record<string, Bloque>,
};
