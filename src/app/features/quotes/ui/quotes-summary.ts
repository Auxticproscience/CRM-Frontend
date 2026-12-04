import { Component, input } from "@angular/core";
import { QuotesStore } from "../data-access/quotes.store";
@Component({
  selector: "crm-quotes-summary",
  templateUrl: "./quotes-summary.html",
})
export class QuotesSummary {
  readonly store = input.required<QuotesStore>();
}
