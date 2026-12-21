import { requireProjectManagerAccess } from "@/lib/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";
import { ticketCsv, type TicketRow } from "@/lib/boletas-export";

type Context = { params: Promise<{ proyectoId: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { proyectoId } = await params;
    const { proyecto, error } = await requireProjectManagerAccess(proyectoId);
    if (error || !proyecto) return error ?? new Response(null, { status: 403 });

    // Algunas instalaciones originales solo guardan ciudad, que no es una dirección.
    const fields = "numero,nombre_cliente,telefono_cliente,vendedor_nombre";
    let withAddress = true;
    return await ticketCsv(proyecto.slug || proyecto.nombre || proyecto.id, async (start, end) => {
      const query = () => supabaseAdmin.from("boletas")
        .select(withAddress ? `${fields},direccion_cliente` : fields)
        .eq("empresa_id", proyecto.empresa_id).eq("proyecto_id", proyecto.id)
        .order("numero", { ascending: true }).range(start, end).overrideTypes<TicketRow[], { merge: false }>();
      let result = await query();
      if (start === 0 && result.error?.code === "42703" && result.error.message.includes("direccion_cliente")) {
        withAddress = false;
        result = await query();
      }
      if (result.error || !result.data) throw new Error("CSV_READ_FAILED");
      return result.data;
    });
  } catch {
    return new Response(null, { status: 500 });
  }
}
