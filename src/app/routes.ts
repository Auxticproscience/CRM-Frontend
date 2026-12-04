import { Routes } from "@angular/router";
export const routes: Routes = [
  {
    path: "",
    loadComponent: () => import("./features/home").then((m) => m.Home),
  },
  {
    path: "gestiones",
    loadComponent: () =>
      import("./features/activities/pages/activities").then(
        (m) => m.Activities,
      ),
  },
  {
    path: "cotizaciones",
    loadComponent: () =>
      import("./features/quotes/pages/quotes").then((m) => m.Quotes),
  },
  {
    path: "dashboard",
    loadComponent: () =>
      import("./features/dashboard").then((m) => m.Dashboard),
  },
  { path: "**", redirectTo: "" },
];
