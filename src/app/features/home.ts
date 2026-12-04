import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
@Component({
  selector: "crm-home",
  imports: [RouterLink],
  template: `<div class="lp-root lp-visible">
    <div class="lp-bg" aria-hidden="true">
      <div class="lp-grid"></div>
      <div class="lp-glow lp-glow-1"></div>
      <div class="lp-glow lp-glow-2"></div>
    </div>
    <div class="lp-main">
      <header class="lp-header">
        <div class="lp-logo-wrap">
          <img src="/images/Logo.png" alt="ProScience logo" class="lp-logo" />
        </div>
        <div class="lp-eyebrow">Sistema de gestión</div>
        <h1 class="lp-title">
          CRM <span class="lp-title-accent">ProScience</span>
        </h1>
        <p class="lp-subtitle">Gestión comercial por zonas</p>
      </header>
      <div class="lp-cards">
        <a class="lp-card" routerLink="/gestiones"
          ><div class="lp-card-top">
            <div class="lp-card-icon">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"
                />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
            </div>
            <span class="lp-badge lp-badge--ready">Activo</span>
          </div>
          <div class="lp-card-body">
            <h2 class="lp-card-title">Gestiones</h2>
            <p class="lp-card-desc">Actividades diarias por zona y asesor</p>
          </div>
          <div class="lp-card-arrow">→</div></a
        ><a class="lp-card" routerLink="/cotizaciones"
          ><div class="lp-card-top">
            <div class="lp-card-icon">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <line x1="12" y1="1" x2="12" y2="23" />
                <path d="M17 5H9.5a3.5 3.5 0 1 0 0 7h5a3.5 3.5 0 1 1 0 7H6" />
              </svg>
            </div>
            <span class="lp-badge lp-badge--ready">Activo</span>
          </div>
          <div class="lp-card-body">
            <h2 class="lp-card-title">Cotizaciones</h2>
            <p class="lp-card-desc">Estado comercial y seguimiento</p>
          </div>
          <div class="lp-card-arrow">→</div></a
        ><a class="lp-card" routerLink="/dashboard"
          ><div class="lp-card-top">
            <div class="lp-card-icon">
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path
                  d="M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14"
                />
                <path d="M16.5 9.4 7.55 4.24M3.29 7 12 12l8.71-5M12 22V12" />
                <circle cx="18.5" cy="15.5" r="2.5" />
                <path d="M20.27 17.27 22 19" />
              </svg>
            </div>
            <span class="lp-badge lp-badge--ready">Activo</span>
          </div>
          <div class="lp-card-body">
            <h2 class="lp-card-title">Dashboard</h2>
            <p class="lp-card-desc">Resumen de actividades y métricas</p>
          </div>
          <div class="lp-card-arrow">→</div></a
        >
      </div>
      <footer class="lp-footer">
        © 2026 ProScience · Datos actualizados diariamente
      </footer>
    </div>
  </div>`,
})
export class Home {}
