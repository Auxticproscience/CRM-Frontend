import { Component, inject } from "@angular/core";
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from "@angular/router";
@Component({
  selector: "app-root",
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: ` <div class="app-root">
    @if (router.url !== "/") {
      <nav class="navbar" aria-label="Navegación principal">
        <a class="navbar-brand" routerLink="/"
          ><img
            src="/images/Logo.png"
            alt="ProScience"
            class="navbar-logo"
          /><span class="navbar-title">CRM ProScience</span></a
        >
        <div class="navbar-tabs">
          @for (tab of tabs; track tab.id) {
            <a
              class="nav-tab"
              [routerLink]="'/' + tab.id"
              routerLinkActive="active"
              >{{ tab.label }}</a
            >
          }
        </div>
      </nav>
    }
    <main class="app-main"><router-outlet /></main>
  </div>`,
})
export class App {
  readonly router = inject(Router);
  readonly tabs = [
    { id: "gestiones", label: "Gestiones" },
    { id: "cotizaciones", label: "Cotizaciones" },
    { id: "dashboard", label: "Dashboard" },
  ];
}
