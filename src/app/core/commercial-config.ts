import { normalizeName } from "./domain";
const normalizarNombre = normalizeName;
export const ZONES: Record<string, readonly string[]> = {
  ORIENTE: [
    "JUAN SEBASTIAN LOPEZ JAIMES",
    "CINDY GUAVITA DIAZ",
    "LUIS EDUARDO RODRIGUEZ DAZA",
    "STEWAR ALEXANDER MORALES HERRERA",
    "JUAN DAVID MARTINEZ DIOSA",
    "MICHAEL JHESIT OSORIO RIOS",
  ],
  OCCIDENTE: [
    "ALEJANDRO CERON PUENTES",
    "SIMON ARIAS ROGELES",
    "MARTHA PATRICIA AVELLANEDA CASTAÑEDA",
    "LEYNER DALLAN DITTA VALLEJO",
    "JULIO CESAR DIAZ COLORADO",
  ],
};
export const DEFAULT_TARGET = {
  gestion: 25,
  visitas: 100,
  llamadas: 125,
};

export const INDIVIDUAL_TARGETS: Record<string, Targets> = {
  [normalizarNombre("JOSE FERNANDO FORERO CARDONA")]: {
    gestion: 50,
    visitas: 70,
    llamadas: 100,
  },
  [normalizarNombre("MONICA ANDREA LOPERA AGUDELO")]: {
    gestion: 100,
    visitas: 25,
    llamadas: 125,
  },
  [normalizarNombre("LUIS GUILLERMO HERNANDEZ BARRAZA")]: {
    gestion: 75,
    visitas: 20,
    llamadas: 100,
  },
  [normalizarNombre("JULIO CESAR DIAZ COLORADO")]: {
    gestion: 100,
    visitas: 60,
    llamadas: 90,
  },
  [normalizarNombre("MICHAEL JHESIT OSORIO RIOS")]: {
    gestion: 100,
    visitas: 60,
    llamadas: 90,
  },
};

export const targetFor = (nombre: string) =>
  INDIVIDUAL_TARGETS[normalizarNombre(nombre)] ?? DEFAULT_TARGET;

export interface Targets {
  gestion: number;
  visitas: number;
  llamadas: number;
}
