import { Component, computed, inject } from "@angular/core";
import { takeUntilDestroyed, toObservable } from "@angular/core/rxjs-interop";
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from "rxjs";
import { CrmApi } from "../core/api";
import { QUOTE_COLUMNS } from "../core/columns";
import { quoteStats } from "../core/domain";
import { ListState } from "../core/list-state";
import { LoadingComponent } from "../shared/loading.component";
import { PageHeader } from "../shared/page-header";
import { ListComponent } from "../shared/list.component";
@Component({
  selector: "crm-quotes",
  imports: [ListComponent, LoadingComponent, PageHeader],
  templateUrl: "./quotes.html",
})
export class Quotes {
  readonly state = new ListState(
    "quotes",
    QUOTE_COLUMNS,
    [
      { key: "propietario", label: "Propietario" },
      { key: "cliente", label: "Cliente" },
      { key: "centroOperacion", label: "Centro operación" },
      { key: "condicionPago", label: "Condición pago" },
      { key: "tipoCliente", label: "Tipo cliente" },
      { key: "listaPrecio", label: "Lista de precios" },
    ],
    ["numeroCotizacion", "cliente", "propietario", "pedidoErp", "puntoEnvio"],
  );
  readonly stats = computed(() => quoteStats(this.state.filtered()));
  constructor() {
    const api = inject(CrmApi);
    toObservable(this.state.filters)
      .pipe(
        map(({ from, to }) => ({ from, to })),
        distinctUntilChanged((a, b) => a.from === b.from && a.to === b.to),
        debounceTime(150),
        tap(() => {
          this.state.error.set("");
          this.state.loading.set(true);
          this.state.data.set([]);
          this.state.page.set(1);
        }),
        switchMap(({ from, to }) =>
          this.state.invalidDates()
            ? of([])
            : api.quotes(from, to).pipe(
                catchError((e: Error) => {
                  this.state.error.set(e.message);
                  return of([]);
                }),
              ),
        ),
        takeUntilDestroyed(),
      )
      .subscribe((rows) => {
        this.state.data.set(rows);
        this.state.loading.set(false);
      });
  }
}
