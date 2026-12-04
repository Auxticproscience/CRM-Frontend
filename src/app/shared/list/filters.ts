import { Component, input } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ListState } from "../../core/list-state";
@Component({
  selector: "crm-filters",
  imports: [FormsModule],
  templateUrl: "./filters.html",
})
export class FiltersComponent {
  readonly state = input.required<ListState>();
}
