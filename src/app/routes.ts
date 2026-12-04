import { Routes } from "@angular/router";
export const routes: Routes = [
  {
    path: "",
    loadComponent: () => import("./features/home").then((m) => m.Home),
  },
  {
    path: "gestiones",
    loadComponent: () =>
      import("./features/activities").then((m) => m.Activities),
  },
  {
    path: "cotizaciones",
    loadComponent: () => import("./features/quotes").then((m) => m.Quotes),
  },
  {
    path: "dashboard",
    loadComponent: () =>
      import("./features/dashboard").then((m) => m.Dashboard),
  },
  { path: "**", redirectTo: "" },
];
