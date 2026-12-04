import { Component, computed, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CrmApi } from "../core/api";
import { ACTIVITY_COLUMNS } from "../core/columns";
import { ZONES } from "../core/commercial-config";
import { targetsFor } from "../core/targets";
import { ListState } from "../core/list-state";
import { LoadingComponent } from "../shared/loading.component";
import { PageHeader } from "../shared/page-header";
import { ListComponent } from "../shared/list.component";
@Component({
  selector: "crm-activities",
  imports: [ListComponent, LoadingComponent, PageHeader],
  templateUrl: "./activities.html",
})
export class Activities {
  readonly state = new ListState(
    "activities",
    ACTIVITY_COLUMNS,
    [
      { key: "estado", label: "Estado" },
      { key: "tipo", label: "Tipo" },
      { key: "propietario", label: "Asesor" },
      { key: "cliente", label: "Cliente" },
    ],
    ["nombre", "descripcion", "cliente", "lugar"],
    ZONES,
  );
  private readonly targetSummary = computed(() =>
    targetsFor(
      this.state.options("propietario"),
      this.state.filters().values["propietario"],
      this.state.filters().zone,
    ),
  );
  readonly ownerLabel = computed(
    () =>
      this.state.filters().values["propietario"] ||
      `${this.targetSummary().count} asesores`,
  );
  readonly indicators = computed(() =>
    (
      [
        { key: "gestion", label: "Gestión", type: "Gestión" },
        { key: "visitas", label: "Visitas", type: "Visita" },
        { key: "llamadas", label: "Llamadas", type: "Llamadas" },
      ] as const
    ).map((item) => {
      const actual = this.state
          .filtered()
          .filter((r) => r["tipo"] === item.type).length,
        target = this.targetSummary().targets[item.key];
      return {
        ...item,
        actual,
        target,
        percent: target ? Math.min((actual / target) * 100, 100) : 0,
      };
    }),
  );
  readonly total = computed(() =>
    this.indicators().reduce((n, i) => n + i.actual, 0),
  );
  readonly completion = computed(
    () => this.indicators().reduce((n, i) => n + i.percent, 0) / 3,
  );
  constructor() {
    inject(CrmApi)
      .activities()
      .pipe(takeUntilDestroyed())
      .subscribe({
        next: (rows) => {
          this.state.data.set(rows);
          this.state.loading.set(false);
        },
        error: (e: Error) => {
          this.state.error.set(e.message);
          this.state.loading.set(false);
        },
      });
  }
}
