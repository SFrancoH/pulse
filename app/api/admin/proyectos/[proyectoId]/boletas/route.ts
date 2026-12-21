import { requireProjectAccess } from "@/lib/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

type PageProps = { params: Promise<{ proyectoId: string }> };

const ESTADOS = new Set(["Disponible", "No disponible", "Debe", "Abonado", "Pagado"]);
const CAMPOS_ADMIN = new Set([
  "estado",
  "nombre_cliente",
  "telefono_cliente",
  "ciudad_cliente",
  "email_cliente",
  "valor_pagado",
  "vendedor_nombre",
  "canal",
]);
const CAMPOS_VENDEDOR = new Set([
  "estado",
  "nombre_cliente",
  "telefono_cliente",
  "ciudad_cliente",
  "email_cliente",
  "valor_pagado",
]);
const PAGE_SIZE = 1000;

function limpiarCambios(input: Record<string, unknown>, vendedor: boolean) {
  const cambios: Record<string, unknown> = {};
  const camposPermitidos = vendedor ? CAMPOS_VENDEDOR : CAMPOS_ADMIN;

  for (const [campo, valor] of Object.entries(input || {})) {
    if (!camposPermitidos.has(campo)) continue;

    if (campo === "estado") {
      const estado = String(valor || "").trim();
      if (!ESTADOS.has(estado)) throw new Error(`Estado inválido: ${estado || "vacío"}`);
      cambios.estado = estado;
    } else if (campo === "valor_pagado") {
      if (valor === "" || valor === null || valor === undefined) cambios.valor_pagado = 0;
      else {
        const numero = Number(valor);
        if (!Number.isFinite(numero) || numero < 0) throw new Error("El valor pagado no es válido.");
        cambios.valor_pagado = numero;
      }
    } else {
      cambios[campo] = String(valor ?? "").trim() || null;
    }
  }

  cambios.updated_at = new Date().toISOString();
  return cambios;
}

export async function GET(_req: Request, { params }: PageProps) {
  try {
    const { proyectoId } = await params;
    const auth = await requireProjectAccess(proyectoId);
    if (auth.error || !auth.session || !auth.proyecto) return auth.error;

    const esVendedor = auth.session.rol === "vendedor";
    const boletas: unknown[] = [];
    let desde = 0;

    while (true) {
      let query = supabaseAdmin
        .from("boletas")
        .select("id,numero,estado,nombre_cliente,telefono_cliente,ciudad_cliente,email_cliente,updated_at,valor_pagado,vendedor_nombre,canal,comprobante_url")
        .eq("proyecto_id", proyectoId)
        .order("numero", { ascending: true })
        .range(desde, desde + PAGE_SIZE - 1);

      if (esVendedor) query = query.eq("vendedor_user_id", auth.session.user_id!);

      const { data, error } = await query;
      if (error) throw error;

      const lote = data || [];
      boletas.push(...lote);

      if (lote.length < PAGE_SIZE) break;
      desde += PAGE_SIZE;
    }

    return Response.json({
      success: true,
      role: auth.session.rol,
      proyecto: auth.proyecto,
      boletas,
      total: boletas.length,
    });
  } catch (error: unknown) {
    return Response.json(
      { success: false, message: error instanceof Error ? error.message : "Error interno." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request, { params }: PageProps) {
  try {
    const { proyectoId } = await params;
    const auth = await requireProjectAccess(proyectoId);
    if (auth.error || !auth.session || !auth.proyecto) return auth.error;

    const esVendedor = auth.session.rol === "vendedor";
    const body = await req.json();
    const ids = [...new Set<string>(Array.isArray(body.ids) ? body.ids.map(String).filter(Boolean) : [])];
    const cambios = limpiarCambios(body.cambios || {}, esVendedor);

    if (ids.length === 0) {
      return Response.json({ success: false, message: "Selecciona al menos una boleta." }, { status: 400 });
    }

    if (Object.keys(cambios).length === 1) {
      return Response.json({ success: false, message: "No hay cambios permitidos para aplicar." }, { status: 400 });
    }

    const empresa = auth.proyecto.empresa_id;
    const vendedor = auth.session.user_id;
    if (esVendedor && !vendedor) return Response.json({ success: false }, { status: 403 });
    const conflicto = (actualizadas = 0) => Response.json({
      success: false, actualizadas,
      message: `Se guardaron ${actualizadas} de ${ids.length}. Revisa la asignación y el estado de las boletas y actualiza la tabla.`,
    }, { status: 409 });

    // Separar las disponibles de las ya vendidas para no cambiar el estado de
    // una boleta abonada o pagada al editar varias filas a la vez.
    const grupos = new Map<string, { estado: string; nuevo: string; ids: string[] }>();
    for (let i = 0; i < ids.length; i += 100) {
      const lote = ids.slice(i, i + 100);
      let lectura = supabaseAdmin.from("boletas")
        .select("id,estado,canal,valor_pagado,updated_at,nombre_cliente,telefono_cliente,vendedor_user_id")
        .eq("empresa_id", empresa).eq("proyecto_id", proyectoId).in("id", lote);
      if (esVendedor) lectura = lectura.eq("vendedor_user_id", vendedor!);
      const { data, error } = await lectura;
      if (error) throw error;
      if (data?.length !== lote.length) return conflicto();
      for (const fila of data) {
        if (fila.canal === "Reserva temporal" ||
            (ids.length === 1 && body.version !== undefined && body.version !== fila.updated_at)) return conflicto();
        let nuevo = String(cambios.estado || fila.estado);
        if (fila.vendedor_user_id && fila.estado === "Disponible" && nuevo === "Disponible" &&
            (cambios.nombre_cliente || cambios.telefono_cliente || cambios.ciudad_cliente)) {
          const nombre = "nombre_cliente" in cambios ? cambios.nombre_cliente : fila.nombre_cliente;
          const telefono = "telefono_cliente" in cambios ? cambios.telefono_cliente : fila.telefono_cliente;
          if (!nombre && !telefono) return Response.json({
            success: false, message: "Ingresa el nombre o el teléfono del comprador junto con la ciudad.",
          }, { status: 400 });
          const pago = Number(cambios.valor_pagado ?? fila.valor_pagado ?? 0);
          const precio = Number(auth.proyecto.precio_boleta);
          nuevo = pago <= 0 ? "Debe" : precio > 0 && pago >= precio ? "Pagado" : "Abonado";
        }
        const clave = JSON.stringify([fila.estado, nuevo]);
        const grupo = grupos.get(clave) || { estado: fila.estado, nuevo, ids: [] as string[] };
        grupo.ids.push(fila.id);
        grupos.set(clave, grupo);
      }
    }

    let actualizadas = 0;
    for (const grupo of grupos.values()) {
      for (let i = 0; i < grupo.ids.length; i += 100) {
        const lote = grupo.ids.slice(i, i + 100);
        let query = supabaseAdmin.from("boletas")
          .update({ ...cambios, estado: grupo.nuevo })
          .eq("empresa_id", empresa).eq("proyecto_id", proyectoId)
          .eq("estado", grupo.estado).in("id", lote);
        if (esVendedor) query = query.eq("vendedor_user_id", vendedor!);
        if (ids.length === 1 && body.version !== undefined) {
          query = body.version === null ? query.is("updated_at", null) : query.eq("updated_at", body.version);
        }
        const { data, error } = await query.select("id,estado,nombre_cliente,telefono_cliente,ciudad_cliente");
        if (error) throw error;
        actualizadas += (data || []).filter(row => row.estado === grupo.nuevo &&
          (["nombre_cliente", "telefono_cliente", "ciudad_cliente"] as const).every(key =>
            !(key in cambios) || row[key] === cambios[key])).length;
        if (data?.length !== lote.length) return conflicto(actualizadas);
      }
    }
    if (actualizadas !== ids.length) return conflicto(actualizadas);
    return Response.json({ success: true, actualizadas });
  } catch (error: unknown) {
    return Response.json(
      { success: false, message: error instanceof Error ? error.message : "Error interno." },
      { status: 500 }
    );
  }
}
