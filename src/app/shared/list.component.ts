import { Component, input } from "@angular/core";
import { ListState } from "../core/list-state";
import { FiltersComponent } from "./list/filters";
import { DataTableComponent } from "./list/data-table";
import { PaginationComponent } from "./list/pagination";
import { ColumnSelectorComponent } from "./list/column-selector";
@Component({
  selector: "crm-list",
  imports: [
    FiltersComponent,
    DataTableComponent,
    PaginationComponent,
    ColumnSelectorComponent,
  ],
  templateUrl: "./list.html",
})
export class ListComponent {
  readonly state = input.required<ListState>();
}
