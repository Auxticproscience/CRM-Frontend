export type Cell = string | number | null | undefined;
export interface CrmRow {
  [key: string]: Cell;
  id?: string | number;
  fechaCreacion?: string;
  propietario?: string;
}
export interface Filters {
  search: string;
  zone: string;
  from: string;
  to: string;
  values: Record<string, string>;
}
export function normalizeName(value: string | null | undefined = ""): string {
  return (value || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .split(/\s+/)
    .sort()
    .join(" ");
}
export function currentMonth(now = new Date()) {
  const year = now.getFullYear(),
    month = now.getMonth();
  const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  return {
    from: `${prefix}-01`,
    to: `${prefix}-${new Date(year, month + 1, 0).getDate()}`,
  };
}
export function filterRows(
  rows: CrmRow[],
  filters: Filters,
  searchKeys: string[],
  zones: Record<string, readonly string[]> = {},
): CrmRow[] {
  const query = filters.search.trim().toLocaleLowerCase("es");
  const names = (zones[filters.zone] || []).map(normalizeName);
  return rows.filter((row) => {
    if (
      query &&
      !searchKeys.some((key) =>
        String(row[key] ?? "")
          .toLocaleLowerCase("es")
          .includes(query),
      )
    )
      return false;
    if (filters.zone && !names.includes(normalizeName(row.propietario)))
      return false;
    if (
      Object.entries(filters.values).some(
        ([key, value]) =>
          value &&
          (key === "propietario"
            ? normalizeName(String(row[key] ?? "")) !== normalizeName(value)
            : String(row[key] ?? "") !== value),
      )
    )
      return false;
    const date = row.fechaCreacion?.slice(0, 10) || "";
    return (
      (!filters.from || date >= filters.from) &&
      (!filters.to || (!!date && date <= filters.to))
    );
  });
}
export function sortRows(
  rows: CrmRow[],
  key: string,
  direction: "asc" | "desc",
): CrmRow[] {
  const money = [
    "valorTotal",
    "valorBruto",
    "valorSubtotal",
    "impuestos",
    "descuentos",
  ];
  return [...rows].sort((a, b) => {
    const av = money.includes(key) ? Number(a[key] || 0) : (a[key] ?? "");
    const bv = money.includes(key) ? Number(b[key] || 0) : (b[key] ?? "");
    return (av < bv ? -1 : av > bv ? 1 : 0) * (direction === "asc" ? 1 : -1);
  });
}
export function quoteStats(rows: CrmRow[]) {
  const sum = (items: CrmRow[]) =>
    items.reduce((n, r) => n + (Number(r["valorSubtotal"]) || 0), 0);
  const ordered = rows.filter((r) => r["pedidoErp"]);
  return {
    total: rows.length,
    subtotal: sum(rows),
    ordered: ordered.length,
    orderedValue: sum(ordered),
  };
}
export function money(value: Cell) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}
export function formatCell(row: CrmRow, key: string): string {
  const value = row[key];
  if (value === null || value === undefined || value === "") return "—";
  if (
    [
      "valorTotal",
      "valorBruto",
      "valorSubtotal",
      "impuestos",
      "descuentos",
    ].includes(key)
  )
    return money(value);
  if (key === "fechaCreacion" || key === "fechaEntrega") {
    const text = String(value);
    const date = new Date(text.length === 10 ? `${text}T00:00:00` : text);
    if (Number.isNaN(date.getTime())) return text;
    return date.toLocaleString("es-CO", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      ...(key === "fechaCreacion"
        ? ({ hour: "2-digit", minute: "2-digit" } as const)
        : {}),
    });
  }
  return String(value);
}
