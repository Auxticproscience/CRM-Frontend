import { Component, input } from "@angular/core";
import { ListState } from "../../core/list-state";
@Component({ selector: "crm-pagination", templateUrl: "./pagination.html" })
export class PaginationComponent {
  readonly state = input.required<ListState>();
}
