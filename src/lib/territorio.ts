import type { Comunidad, Municipio } from './types';

// Para añadir una comunidad: ponla en `disponible: true` y crea src/content/ccaa/<id>/ (ver README).
export const COMUNIDADES: Comunidad[] = [
  { id: 'andalucia', nombre: 'Andalucía', disponible: false, provincias: ['Almería','Cádiz','Córdoba','Granada','Huelva','Jaén','Málaga','Sevilla'] },
  { id: 'aragon', nombre: 'Aragón', disponible: false, provincias: ['Huesca','Teruel','Zaragoza'] },
  { id: 'asturias', nombre: 'Asturias', disponible: false, provincias: ['Asturias'] },
  { id: 'baleares', nombre: 'Illes Balears', disponible: false, provincias: ['Illes Balears'] },
  { id: 'canarias', nombre: 'Canarias', disponible: false, provincias: ['Las Palmas','Santa Cruz de Tenerife'] },
  { id: 'cantabria', nombre: 'Cantabria', disponible: false, provincias: ['Cantabria'] },
  { id: 'castilla-la-mancha', nombre: 'Castilla-La Mancha', disponible: false, provincias: ['Albacete','Ciudad Real','Cuenca','Guadalajara','Toledo'] },
  { id: 'castilla-y-leon', nombre: 'Castilla y León', disponible: false, provincias: ['Ávila','Burgos','León','Palencia','Salamanca','Segovia','Soria','Valladolid','Zamora'] },
  { id: 'cataluna', nombre: 'Cataluña', disponible: true, provincias: ['Barcelona','Girona','Lleida','Tarragona'], webOficial: 'https://web.gencat.cat' },
  { id: 'ceuta', nombre: 'Ceuta', disponible: false, provincias: ['Ceuta'] },
  { id: 'extremadura', nombre: 'Extremadura', disponible: false, provincias: ['Badajoz','Cáceres'] },
  { id: 'galicia', nombre: 'Galicia', disponible: false, provincias: ['A Coruña','Lugo','Ourense','Pontevedra'] },
  { id: 'madrid', nombre: 'Comunidad de Madrid', disponible: false, provincias: ['Madrid'] },
  { id: 'melilla', nombre: 'Melilla', disponible: false, provincias: ['Melilla'] },
  { id: 'murcia', nombre: 'Región de Murcia', disponible: false, provincias: ['Murcia'] },
  { id: 'navarra', nombre: 'Navarra', disponible: false, provincias: ['Navarra'] },
  { id: 'pais-vasco', nombre: 'País Vasco', disponible: false, provincias: ['Álava','Bizkaia','Gipuzkoa'] },
  { id: 'la-rioja', nombre: 'La Rioja', disponible: false, provincias: ['La Rioja'] },
  { id: 'valencia', nombre: 'Comunitat Valenciana', disponible: false, provincias: ['Alicante','Castellón','Valencia'] },
];

// Municipios con contenido propio. "otro" = cualquier otro municipio de la comunidad (contenido general).
export const MUNICIPIOS: Municipio[] = [
  { id: 'barcelona', nombre: 'Barcelona', ccaa: 'cataluna', provincia: 'Barcelona' },
  { id: 'otro-cataluna', nombre: 'Otro municipio de Cataluña', ccaa: 'cataluna' },
];

export const getComunidad = (id?: string) => COMUNIDADES.find((c) => c.id === id);
export const municipiosDe = (ccaa?: string) => MUNICIPIOS.filter((m) => m.ccaa === ccaa);
