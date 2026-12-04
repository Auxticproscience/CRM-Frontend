import { Component, inject } from "@angular/core";
import { QuotesStore } from "../data-access/quotes.store";
import { QuotesSummary } from "../ui/quotes-summary";
import { LoadingComponent } from "../../../shared/loading.component";
import { PageHeader } from "../../../shared/page-header";
import { ListComponent } from "../../../shared/list.component";
@Component({
  selector: "crm-quotes",
  imports: [LoadingComponent, PageHeader, ListComponent, QuotesSummary],
  providers: [QuotesStore],
  templateUrl: "./quotes.html",
})
export class Quotes {
  readonly store = inject(QuotesStore);
}
