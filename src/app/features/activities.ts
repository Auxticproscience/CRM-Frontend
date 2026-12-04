import { Component, computed, DestroyRef, inject } from "@angular/core";
import { takeUntilDestroyed } from "@angular/core/rxjs-interop";
import { CrmApi } from "../core/api";
import { ACTIVITY_COLUMNS } from "../core/columns";
import { ZONES } from "../core/commercial-config";
import { targetsFor } from "../core/targets";
import { ListState } from "../core/list-state";
import { ListComponent } from "../shared/list.component";
@Component({
  selector: "crm-activities",
  imports: [ListComponent],
  template: ` <header class="topbar">
      <h1>Gestiones</h1>
      <span class="topbar-meta">{{ state.now() }}</span>
    </header>
    <div class="main">
      <div class="stats-bar">
        <div class="stat-card">
          <span class="stat-label"
            >Total · {{ state.filters().from || "Inicio" }} →
            {{ state.filters().to || "Hoy" }}</span
          ><span class="stat-value accent">{{ total() }}</span>
        </div>
        @for (item of indicators(); track item.key) {
          <div class="stat-card">
            <span class="stat-label">{{ item.label }} · {{ ownerLabel() }}</span
            ><span class="stat-value">{{ item.actual }}</span>
            <p>
              {{ item.percent.toFixed(1) }}% · {{ item.actual }} /
              {{ item.target }}
            </p>
            <div class="progress-barGesti">
              <div
                class="progress-fillGesti"
                [style.width.%]="item.percent"
                [style.backgroundColor]="
                  item.percent >= 100
                    ? 'rgb(19,199,28)'
                    : item.percent >= 60
                      ? 'rgb(255,180,0)'
                      : 'rgb(220,50,50)'
                "
              ></div>
            </div>
          </div>
        }
        <div class="stat-card">
          <span class="stat-label">Cumplimiento total</span
          ><span class="stat-value">{{ completion().toFixed(1) }}%</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Filtrados</span
          ><span class="stat-value">{{ state.filtered().length }}</span>
        </div>
      </div>
    </div>
    <crm-list [state]="state" />`,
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
    const destroy = inject(DestroyRef),
      timer = setInterval(
        () => this.state.now.set(new Date().toLocaleString("es-CO")),
        30000,
      );
    destroy.onDestroy(() => clearInterval(timer));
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
