export type Nivel = 'estatal' | 'autonomico' | 'municipal';
export type Fuente = { titulo: string; url: string };

export type Tramite = {
  id: string;
  nivel: Nivel;
  titulo: string;
  resumen: string;
  quien: string;
  requisitos: string[];
  documentos: string[];
  pasos: string[];
  donde: string;
  cita?: { texto: string; url?: string };
  tasa?: string;
  plazo?: string;
  errores: string[];
  relacionados: string[];
  pendiente: string[];
  fuentes: Fuente[];
  revisado: string;
};

/** Parte que depende de la comunidad o del municipio. Todos los campos son opcionales salvo título y fuentes. */
export type Bloque = Partial<Omit<Tramite, 'id' | 'nivel' | 'resumen' | 'quien' | 'relacionados'>> & {
  titulo: string;
  intro?: string;
  fuentes: Fuente[];
  revisado: string;
};

export type Comunidad = {
  id: string;
  nombre: string;
  disponible: boolean;
  provincias: string[];
  webOficial?: string;
};
export type Municipio = { id: string; nombre: string; ccaa: string; provincia?: string };
