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
