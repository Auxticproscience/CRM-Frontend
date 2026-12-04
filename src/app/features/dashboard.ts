import { Component } from "@angular/core";
@Component({
  selector: "crm-dashboard",
  template: `<iframe
    title="Dashboard ProScience"
    src="https://app.powerbi.com/view?r=eyJrIjoiYjAxYjY3MjEtYTE2ZS00ZDM2LThmNmMtZjlkMTA3MzJjNjFmIiwidCI6ImQxNmVlOGMyLTA3NGMtNDVjZC05YmZlLTE4NDc4YzJkNzJjOSJ9"
    style="width:100%;height:100vh;border:0"
    allowfullscreen
  ></iframe>`,
})
export class Dashboard {}
