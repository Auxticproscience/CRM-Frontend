import { computed, signal } from "@angular/core";
import { Column } from "./columns";
import {
  CrmRow,
  Filters,
  currentMonth,
  filterRows,
  sortRows,
  formatCell,
  money,
} from "./domain";
export interface FilterField {
  key: string;
  label: string;
}
export class ListState {
  readonly data = signal<CrmRow[]>([]);
  readonly loading = signal(true);
  readonly error = signal("");
  readonly filters = signal<Filters>({
    search: "",
    zone: "",
    ...currentMonth(),
    values: {},
  });
  readonly page = signal(1);
  readonly sortKey = signal("fechaCreacion");
  readonly sortDir = signal<"asc" | "desc">("desc");
  readonly pageSize = 25;
  readonly columnPanel = signal(false);
  readonly visibleKeys = signal<string[]>([]);
  readonly format = formatCell;
  readonly money = money;
  constructor(
    readonly kind: "activities" | "quotes",
    readonly columns: Column[],
    readonly fields: FilterField[],
    private readonly searchKeys: string[],
    private readonly zones: Record<string, readonly string[]> = {},
  ) {
    this.visibleKeys.set(
      columns
        .filter((c) => kind === "activities" || c.default)
        .map((c) => c.key),
    );
  }
  readonly filtered = computed(() =>
    sortRows(
      filterRows(this.data(), this.filters(), this.searchKeys, this.zones),
      this.sortKey(),
      this.sortDir(),
    ),
  );
  readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.filtered().length / this.pageSize)),
  );
  readonly currentPage = computed(() =>
    Math.min(this.page(), this.totalPages()),
  );
  readonly rows = computed(() =>
    this.filtered().slice(
      (this.currentPage() - 1) * this.pageSize,
      this.currentPage() * this.pageSize,
    ),
  );
  readonly visibleColumns = computed(() =>
    this.columns.filter((c) => this.visibleKeys().includes(c.key)),
  );
  readonly chips = computed(() => {
    const f = this.filters();
    return [
      { key: "search", label: f.search },
      { key: "zone", label: f.zone },
      { key: "from", label: f.from ? `Desde ${f.from}` : "" },
      { key: "to", label: f.to ? `Hasta ${f.to}` : "" },
      ...this.fields.map((field) => ({
        key: field.key,
        label: f.values[field.key] || "",
      })),
    ].filter((c) => c.label);
  });
  readonly invalidDates = computed(
    () =>
      !!this.filters().from &&
      !!this.filters().to &&
      this.filters().from > this.filters().to,
  );
  private readonly optionLists = computed(() => {
    const lists: Record<string, string[]> = {};
    for (const field of this.fields) {
      lists[field.key] = [
        ...new Set(
          this.data()
            .map((row) => String(row[field.key] ?? ""))
            .filter(Boolean),
        ),
      ].sort();
    }
    return lists;
  });
  options(key: string): string[] {
    return this.optionLists()[key] || [];
  }
  change(key: string, value: string) {
    this.page.set(1);
    this.filters.update((f) =>
      ["search", "zone", "from", "to"].includes(key)
        ? { ...f, [key]: value }
        : { ...f, values: { ...f.values, [key]: value } },
    );
  }
  clear() {
    this.page.set(1);
    this.filters.set({
      search: "",
      zone: "",
      ...(this.kind === "quotes" ? currentMonth() : { from: "", to: "" }),
      values: {},
    });
  }
  sort(key: string) {
    this.sortDir.set(
      this.sortKey() === key && this.sortDir() === "asc" ? "desc" : "asc",
    );
    this.sortKey.set(key);
    this.page.set(1);
  }
  toggleColumn(key: string) {
    this.visibleKeys.update((keys) =>
      keys.includes(key)
        ? keys.length > 1
          ? keys.filter((k) => k !== key)
          : keys
        : [...keys, key],
    );
  }
  badge(row: CrmRow, key: string) {
    if (!["estado", "tipo"].includes(key)) return "";
    const value = row[key];
    return (
      "badge " +
      (value === "Realizada"
        ? "badge-green"
        : value === "En Proceso"
          ? "badge-amber"
          : ["Asignada", "Visita"].includes(String(value))
            ? "badge-blue"
            : "badge-gray")
    );
  }
}
