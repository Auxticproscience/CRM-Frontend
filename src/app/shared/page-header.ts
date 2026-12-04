import { Component, DestroyRef, inject, input, signal } from "@angular/core";

@Component({
  selector: "crm-page-header",
  template: `<header class="topbar">
    <h1>{{ title() }}</h1>
    <time class="topbar-meta">{{ now() }}</time>
  </header>`,
})
export class PageHeader {
  readonly title = input.required<string>();
  readonly now = signal(new Date().toLocaleString("es-CO"));
  constructor() {
    const timer = setInterval(
      () => this.now.set(new Date().toLocaleString("es-CO")),
      30000,
    );
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
