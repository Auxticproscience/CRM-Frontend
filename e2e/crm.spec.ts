import { test, expect } from "@playwright/test";
function month() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-02T12:00:00`;
}
test("navegación, zonas, metas, limpieza y paginación", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/api/actividades", (route) =>
    route.fulfill({
      json: Array.from({ length: 30 }, (_, i) => ({
        id: i,
        fechaCreacion: month(),
        nombre: `Actividad ${i}`,
        tipo: "Gestión",
        estado: "Realizada",
        propietario: "JULIO CESAR DIAZ COLORADO",
        cliente: "Cliente de prueba",
      })),
    }),
  );
  await page.goto("/");
  await page.getByRole("link", { name: /Gestiones Actividades/ }).click();
  await expect(page.getByRole("heading", { name: "Gestiones" })).toBeVisible();
  await expect(page.locator("tbody tr")).toHaveCount(25);
  await page.getByRole("button", { name: "Siguiente", exact: true }).click();
  await expect(page.locator("tbody tr")).toHaveCount(5);
  await page.getByLabel("Zona", { exact: true }).selectOption("OCCIDENTE");
  await expect(page.locator("tbody tr")).toHaveCount(25);
  await page
    .getByLabel("Asesor", { exact: true })
    .selectOption("JULIO CESAR DIAZ COLORADO");
  await expect(page.getByText("30.0% · 30 / 100")).toBeVisible();
  await page.getByRole("button", { name: "Limpiar todo" }).click();
  await expect(page.getByLabel("Zona", { exact: true })).toHaveValue("");
  await page.reload();
  await expect(page.getByRole("heading", { name: "Gestiones" })).toBeVisible();
  expect(errors).toEqual([]);
});
test("cotizaciones carga todas las páginas, calcula subtotal y permite elegir columnas", async ({
  page,
}) => {
  await page.route("**/api/cotizaciones?*", (route) => {
    const index = Number(
      new URL(route.request().url()).searchParams.get("page"),
    );
    return route.fulfill({
      json: {
        content: [
          {
            id: index,
            numeroCotizacion: `COT-${index}`,
            fechaCreacion: month(),
            cliente: "Cliente prueba",
            valorSubtotal: index ? 200 : 100,
            valorTotal: index ? 238 : 119,
            pedidoErp: index ? null : "ERP-1",
          },
        ],
        totalPages: 2,
        last: index === 1,
      },
    });
  });
  await page.goto("/cotizaciones");
  await expect(page.locator("tbody tr")).toHaveCount(2);
  await expect(
    page.locator(".stat-item").filter({ hasText: "Forecast" }),
  ).toContainText("300");
  await expect(
    page.locator(".stat-item").filter({ hasText: "Payland" }),
  ).toContainText("100");
  await page.getByRole("button", { name: /Columnas/ }).click();
  await page.getByLabel("Pedido ERP", { exact: true }).check();
  await page.getByRole("button", { name: "Cerrar", exact: true }).click();
  await expect(
    page.getByRole("columnheader", { name: /Pedido ERP/ }),
  ).toBeVisible();
  await page.getByLabel("Buscar", { exact: true }).fill("COT-1");
  await expect(page.locator("tbody tr")).toHaveCount(1);
});
test("muestra errores del backend sin dejar carga permanente", async ({
  page,
}) => {
  await page.route("**/api/actividades", (route) =>
    route.fulfill({
      status: 503,
      json: { mensaje: "Servicio temporalmente no disponible" },
    }),
  );
  await page.goto("/gestiones");
  await expect(page.getByRole("alert")).toContainText(
    "Servicio temporalmente no disponible",
  );
  await expect(page.getByText("Cargando datos…")).toHaveCount(0);
});

test("loader de gestiones permanece durante la petición y desaparece al fallar", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("**/api/actividades", async (route) => {
    await pending;
    await route.fulfill({ status: 503, json: { mensaje: "Error de prueba" } });
  });
  await page.goto("/gestiones");
  await expect(page.getByRole("status")).toHaveText("Cargando gestiones");
  await expect(page.locator("crm-activities > section")).toHaveAttribute(
    "inert",
    "",
  );
  release();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.getByRole("alert")).toHaveText("Error de prueba");
  await expect(page.locator("crm-activities > section")).not.toHaveAttribute(
    "inert",
    "",
  );
});

test("loader de cotizaciones espera todas las páginas y se reactiva al cambiar fechas", async ({
  page,
}) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => {
    release = resolve;
  });
  let secondPageRequested!: () => void;
  const requested = new Promise<void>((resolve) => {
    secondPageRequested = resolve;
  });
  await page.route("**/api/cotizaciones?*", async (route) => {
    const index = Number(
      new URL(route.request().url()).searchParams.get("page"),
    );
    if (index === 1) {
      secondPageRequested();
      await pending;
    }
    await route.fulfill({
      json: {
        content: [
          {
            id: index,
            fechaCreacion: month(),
            numeroCotizacion: `COT-${index}`,
          },
        ],
        totalPages: 2,
        last: index === 1,
      },
    });
  });
  await page.goto("/cotizaciones");
  await requested;
  await expect(page.getByRole("status")).toHaveText("Cargando cotizaciones");
  release();
  await expect(page.getByRole("status")).toHaveCount(0);
  await expect(page.locator("tbody tr")).toHaveCount(2);
  let releaseRefresh!: () => void;
  const refresh = new Promise<void>((resolve) => {
    releaseRefresh = resolve;
  });
  await page.route("**/api/cotizaciones?*", async (route) => {
    await refresh;
    await route.fulfill({ json: { content: [], totalPages: 1, last: true } });
  });
  await page.getByLabel("Desde", { exact: true }).fill("2026-01-01");
  await expect(page.getByRole("status")).toHaveText("Cargando cotizaciones");
  releaseRefresh();
  await expect(page.getByRole("status")).toHaveCount(0);
});

test.describe("pantalla pequeña", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("los controles caben y la tabla conserva desplazamiento propio", async ({ page }) => {
    await page.route("**/api/actividades", route => route.fulfill({ json: [{id:1,fechaCreacion:month(),nombre:"Actividad de prueba",tipo:"Gestión",propietario:"JULIO CESAR DIAZ COLORADO"}] }));
    await page.goto("/gestiones");
    await expect(page.getByRole("status")).toHaveCount(0);
    await expect(page.getByLabel("Zona",{exact:true})).toBeVisible();
    await expect(page.getByRole("button",{name:"Siguiente",exact:true})).toBeVisible();
    const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
    const overflow = await page.evaluate(() => Array.from(document.querySelectorAll("body *")).filter(el => { const r=el.getBoundingClientRect(); return r.right > innerWidth+1 && !el.closest(".table-wrap"); }).map(el=>({tag:el.tagName,cls:el.className,width:el.getBoundingClientRect().width,right:el.getBoundingClientRect().right})).slice(0,15));
    expect(fits, JSON.stringify(overflow)).toBe(true);
    const table = page.getByRole("region",{name:"Resultados, desplaza horizontalmente para ver todas las columnas"});
    await expect(table).toBeVisible();
    expect(await table.evaluate(el=>el.scrollWidth > el.clientWidth)).toBe(true);
  });
});

test.describe("cabecera móvil", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("la navegación no se superpone al título", async ({ page }) => {
    await page.route("**/api/actividades", route => route.fulfill({json:[]}));
    await page.goto("/gestiones");
    const heading = page.getByRole("heading",{name:"Gestiones",exact:true});
    await expect(heading).toBeVisible();
    const titleTop = await heading.evaluate(el=>el.getBoundingClientRect().top);
    const navBottom = await page.getByRole("navigation").evaluate(el=>el.getBoundingClientRect().bottom);
    expect(titleTop).toBeGreaterThanOrEqual(navBottom);
  });
});
