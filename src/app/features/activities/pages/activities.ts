import { Component, inject } from "@angular/core";
import { ActivitiesStore } from "../data-access/activities.store";
import { ActivitiesSummary } from "../ui/activities-summary";
import { LoadingComponent } from "../../../shared/loading.component";
import { PageHeader } from "../../../shared/page-header";
import { ListComponent } from "../../../shared/list.component";
@Component({
  selector: "crm-activities",
  imports: [LoadingComponent, PageHeader, ListComponent, ActivitiesSummary],
  providers: [ActivitiesStore],
  templateUrl: "./activities.html",
})
export class Activities {
  readonly store = inject(ActivitiesStore);
}
