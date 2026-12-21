export type TicketRow = {
  numero: string;
  nombre_cliente: string | null;
  direccion_cliente?: string | null;
  telefono_cliente: string | null;
  vendedor_nombre: string | null;
};

function cell(value: string | null | undefined) {
  const text = String(value ?? "");
  // Conservar teléfonos internacionales y neutralizar fórmulas en hojas de cálculo.
  const dangerous = /^[\s\u0000-\u001f]*[=+@-]/.test(text) && !/^\+[0-9 ()-]+$/.test(text);
  return '"' + (dangerous ? "'" : "") + text.replaceAll('"', '""') + '"';
}

export async function ticketCsv(
  project: string,
  read: (start: number, end: number) => Promise<TicketRow[]>,
) {
  const lines = ["Número,Nombre del cliente,Dirección del cliente,Teléfono del cliente,Vendedor nombre"];
  let offset = 0;
  for (;;) {
    const rows = await read(offset, offset + 999);
    if (!rows.length) break;
    for (const row of rows) {
      lines.push([String(row.numero).padStart(4, "0"), row.nombre_cliente,
        row.direccion_cliente, row.telefono_cliente, row.vendedor_nombre].map(cell).join(","));
    }
    // Avanzar por la cantidad real incluso si el servidor limita el tamaño del lote.
    offset += rows.length;
  }
  const slug = project.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 90) || "proyecto";
  return new Response("\uFEFF" + lines.join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="boletas-${slug}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
