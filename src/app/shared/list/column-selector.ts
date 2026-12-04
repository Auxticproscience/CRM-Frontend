import { Component, input } from "@angular/core";
import { ListState } from "../../core/list-state";
@Component({
  selector: "crm-column-selector",
  templateUrl: "./column-selector.html",
})
export class ColumnSelectorComponent {
  readonly state = input.required<ListState>();
}
