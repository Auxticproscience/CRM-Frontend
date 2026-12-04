import { Component, input } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ListState } from "../core/list-state";
@Component({
  selector: "crm-list",
  imports: [FormsModule],
  templateUrl: "./list.html",
})
export class ListComponent {
  readonly state = input.required<ListState>();
}
