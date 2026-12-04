import { normalizeName } from "./domain";
import { targetFor, Targets, ZONES } from "./commercial-config";
export function targetsFor(owners: string[], selected = "", zone = "") {
  let names = selected ? [selected] : zone ? [...(ZONES[zone] || [])] : owners;
  if (zone) {
    const allowed = (ZONES[zone] || []).map(normalizeName);
    names = names.filter((n) => allowed.includes(normalizeName(n)));
  }
  const unique = [...new Map(names.map((n) => [normalizeName(n), n])).values()];
  const targets = unique.reduce(
    (sum, name) => {
      const t = targetFor(name);
      return {
        gestion: sum.gestion + t.gestion,
        visitas: sum.visitas + t.visitas,
        llamadas: sum.llamadas + t.llamadas,
      };
    },
    { gestion: 0, visitas: 0, llamadas: 0 } as Targets,
  );
  return { targets, count: unique.length };
}
