import { requireProjectManagerAccess } from "@/lib/require-admin";
import { supabaseAdmin } from "@/lib/supabase-admin";

type Context = { params: Promise<{ proyectoId: string }> };

export async function GET(request: Request, { params }: Context) {
  const numero = new URL(request.url).searchParams.get("numero");
  if (!numero || !/^[0-9]{4}$/.test(numero)) return new Response(null, { status: 400 });
  const { proyectoId } = await params;
  const auth = await requireProjectManagerAccess(proyectoId);
  if (auth.error || !auth.proyecto) return auth.error ?? new Response(null, { status: 403 });
  const project = auth.proyecto;
  const db = supabaseAdmin;
  const { data, error } = await db.from("boletas").select("id")
    .eq("empresa_id", project.empresa_id).eq("proyecto_id", project.id)
    .eq("numero", numero).maybeSingle();
  if (error) return new Response(null, { status: 500 });
  if (!data) return new Response(null, { status: 404 });
  const url = "/boleta?" + new URLSearchParams({
    id: project.empresa_id, proyecto: project.id, numero: data.id,
  });
  return Response.json({ url }, { headers: { "Cache-Control": "private, no-store" } });
}
