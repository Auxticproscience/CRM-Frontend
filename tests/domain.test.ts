import { test } from "node:test";
import assert from "node:assert/strict";
import {
  currentMonth,
  filterRows,
  normalizeName,
  sortRows,
  quoteStats,
} from "../src/app/core/domain.ts";
import { targetsFor } from "../src/app/core/targets.ts";
const empty = { search: "", zone: "", from: "", to: "", values: {} };
test("el mes incluye el último día de febrero bisiesto", () =>
  assert.deepEqual(currentMonth(new Date(2024, 1, 10)), {
    from: "2024-02-01",
    to: "2024-02-29",
  }));
test("los nombres coinciden sin depender del orden o las tildes", () =>
  assert.equal(
    normalizeName("  DÍAZ  JULIO CESAR COLORADO "),
    normalizeName("JULIO CESAR DIAZ COLORADO"),
  ));
test("zonas y metas usan las mismas personas, sin duplicar nombres invertidos", () => {
  const result = targetsFor([
    "JULIO CESAR DIAZ COLORADO",
    "DIAZ COLORADO JULIO CESAR",
  ]);
  assert.equal(result.count, 1);
  assert.deepEqual(result.targets, { gestion: 100, visitas: 60, llamadas: 90 });
  assert.deepEqual(
    targetsFor([], "MICHAEL JHESIT OSORIO RIOS", "ORIENTE").targets,
    { gestion: 100, visitas: 60, llamadas: 90 },
  );
  assert.equal(
    targetsFor([], "MICHAEL JHESIT OSORIO RIOS", "OCCIDENTE").count,
    0,
  );
  assert.equal(targetsFor([], "", "ORIENTE").count, 6);
});
test("conserva las cinco metas individuales y la meta general", () => {
  for (const [name, expected] of [
    [
      "JOSE FERNANDO FORERO CARDONA",
      { gestion: 50, visitas: 70, llamadas: 100 },
    ],
    [
      "MONICA ANDREA LOPERA AGUDELO",
      { gestion: 100, visitas: 25, llamadas: 125 },
    ],
    [
      "LUIS GUILLERMO HERNANDEZ BARRAZA",
      { gestion: 75, visitas: 20, llamadas: 100 },
    ],
    ["ASESOR NUEVO", { gestion: 25, visitas: 100, llamadas: 125 }],
  ] as const)
    assert.deepEqual(targetsFor([name]).targets, expected);
});
test("incluye fracciones de segundo al final del día y excluye el día siguiente", () => {
  const rows = [
    { fechaCreacion: "2026-12-04T23:59:59.999" },
    { fechaCreacion: "2026-12-05T00:00:00" },
    { fechaCreacion: null },
  ];
  assert.equal(
    filterRows(
      rows as never,
      { ...empty, from: "2026-12-04", to: "2026-12-04" },
      [],
    ).length,
    1,
  );
});
test("combina búsqueda, zona y asesor normalizado", () => {
  const rows = [
    {
      propietario: "DIAZ COLORADO JULIO CESAR",
      cliente: "Prueba",
      fechaCreacion: "2026-12-04",
    },
  ];
  assert.equal(
    filterRows(
      rows,
      {
        ...empty,
        search: " prueba ",
        zone: "OCCIDENTE",
        values: { propietario: "JULIO CESAR DIAZ COLORADO" },
      },
      ["cliente"],
      { OCCIDENTE: ["JULIO CESAR DIAZ COLORADO"] },
    ).length,
    1,
  );
});
test("ordena importes recibidos como texto numéricamente sin mutar los originales", () => {
  const rows = [{ valorTotal: "100" }, { valorTotal: "20" }];
  assert.equal(sortRows(rows, "valorTotal", "asc")[0]["valorTotal"], "20");
  assert.equal(rows[0].valorTotal, "100");
});
test("Forecast y Payland usan subtotal y separan pedidos ERP", () => {
  assert.deepEqual(
    quoteStats([
      { valorSubtotal: "100", pedidoErp: "ERP1" },
      { valorSubtotal: 200, pedidoErp: "" },
    ]),
    { total: 2, subtotal: 300, ordered: 1, orderedValue: 100 },
  );
});
