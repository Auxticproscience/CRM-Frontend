import { Component, input } from "@angular/core";
import { ActivitiesStore } from "../data-access/activities.store";
@Component({
  selector: "crm-activities-summary",
  templateUrl: "./activities-summary.html",
})
export class ActivitiesSummary {
  readonly store = input.required<ActivitiesStore>();
}
