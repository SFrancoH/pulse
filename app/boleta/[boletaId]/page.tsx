import { datosComprador } from "@/lib/boleta-comprador";
import BoletaVirtual from "../BoletaVirtual";
import { supabaseAdmin } from "@/lib/supabase-admin";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" as const };

type PageProps = {
  params: Promise<{
    boletaId: string;
  }>;
};

export default async function BoletaPage({ params }: PageProps) {
  const { boletaId } = await params;

  const { data: boleta, error } = await supabaseAdmin
    .from("boletas")
    .select("id,empresa_id,proyecto_id,numero,estado,nombre_cliente,telefono_cliente,ciudad_cliente,valor_pagado,vendedor_nombre,vendedor_user_id")
    .eq("id", boletaId)
    .single();

  if (error || !boleta) {
    return (
      <main className="min-h-screen bg-[#F2EDE4] px-4 py-10 text-[#1A1A1A]">
        <section className="mx-auto max-w-xl rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-3xl font-bold">Boleta no encontrada</h1>
          <p className="mt-3 text-[#9A9187]">No fue posible encontrar la información de esta boleta.</p>
        </section>
      </main>
    );
  }

  const { data: empresa } = await supabaseAdmin
    .from("empresas")
    .select("nombre")
    .eq("id", boleta.empresa_id)
    .maybeSingle();

  const { data: proyecto } = await supabaseAdmin
    .from("proyectos")
    .select("nombre,flyer_url,precio_boleta")
    .eq("id", boleta.proyecto_id)
    .eq("empresa_id", boleta.empresa_id)
    .maybeSingle();

  const comprador = datosComprador(boleta);
  const pagado = Number(boleta.valor_pagado || 0);
  const precio = proyecto?.precio_boleta == null ? null : Number(proyecto.precio_boleta);
  return (
    <BoletaVirtual key={boletaId} empresaId={boleta.empresa_id} boletaId={boleta.id} empresa={empresa?.nombre} proyectoId={boleta.proyecto_id}
      proyecto={proyecto?.nombre || boleta.proyecto_id} poster={proyecto?.flyer_url}
      numero={boleta.numero} estado={boleta.estado || "Desconocido"}
      nombre={comprador.nombre_cliente} ciudad={comprador.ciudad_cliente} telefono={comprador.telefono_cliente}
      vendedor={boleta.vendedor_nombre} precio={precio} pagado={pagado}
      saldo={precio == null ? null : Math.max(0, precio - pagado)} />
  );
}
