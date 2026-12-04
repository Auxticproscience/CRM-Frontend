import { Component, input } from "@angular/core";
import { ListState } from "../../core/list-state";
@Component({ selector: "crm-data-table", templateUrl: "./data-table.html" })
export class DataTableComponent {
  readonly state = input.required<ListState>();
}
