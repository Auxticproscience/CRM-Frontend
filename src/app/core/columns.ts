export interface Column {
  key: string;
  label: string;
  default?: boolean;
}
export const QUOTE_COLUMNS: Column[] = [
  { key: "fechaCreacion", label: "Fecha creación", default: true },
  { key: "numeroCotizacion", label: "Cotización", default: true },
  { key: "propietario", label: "Propietario", default: true },
  { key: "cliente", label: "Cliente", default: true },
  { key: "valorTotal", label: "Valor total", default: true },
  { key: "centroOperacion", label: "Centro operación", default: true },
  { key: "creadoPor", label: "Creado por", default: false },
  { key: "vendedor", label: "Vendedor", default: false },
  { key: "puntoEnvio", label: "Punto de envío", default: false },
  { key: "tipoCliente", label: "Tipo cliente", default: false },
  { key: "listaPrecio", label: "Lista de precios", default: false },
  { key: "condicionPago", label: "Condición pago", default: false },
  { key: "fechaEntrega", label: "Fecha entrega", default: false },
  { key: "valorBruto", label: "Valor bruto", default: false },
  { key: "valorSubtotal", label: "Subtotal", default: false },
  { key: "impuestos", label: "Impuestos", default: false },
  { key: "descuentos", label: "Descuentos", default: false },
  { key: "pedidoErp", label: "Pedido ERP", default: false },
];
export const ACTIVITY_COLUMNS: Column[] = [
  { key: "fechaCreacion", label: "Fecha" },
  { key: "nombre", label: "Nombre / Asunto" },
  { key: "estado", label: "Estado" },
  { key: "tipo", label: "Tipo" },
  { key: "propietario", label: "Asesor" },
  { key: "cliente", label: "Cliente" },
  { key: "lugar", label: "Lugar" },
];
