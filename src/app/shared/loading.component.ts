import { Component, input } from "@angular/core";

@Component({
  selector: "crm-loading",
  templateUrl: "./loading.html",
  styleUrl: "./loading.css",
})
export class LoadingComponent {
  readonly active = input(false);
  readonly message = input("Cargando información");
}
