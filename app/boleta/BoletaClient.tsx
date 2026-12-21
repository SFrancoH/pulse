"use client";

import BoletaVirtual from "./BoletaVirtual";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type BoletaResponse = {
  success: boolean;
  message?: string;
  proyecto?: { nombre: string; flyer_url?: string | null; precio_boleta: number };
  boleta?: { numero: string; estado: string; disponible: boolean; nombre_cliente?: string | null; ciudad_cliente?: string | null; telefono_cliente?: string | null; valor_pagado: number; saldo_pendiente: number };
  vendedor?: { nombre: string; telefono?: string | null } | null;
};

export default function BoletaPublicaPage() {
  const params = useSearchParams();
  return <Consulta key={params.toString()} params={params} />;
}

function Consulta({ params }: { params: Pick<URLSearchParams, "get"> }) {
  const [data, setData] = useState<BoletaResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const empresa = params.get("id") || "";
    const proyecto = params.get("proyecto") || "";
    const numero = params.get("numero") || "";

    let live = true;
    async function cargar() {
      try {
        setLoading(true);
        setError("");
        const query = new URLSearchParams({ id: empresa, proyecto, numero });
        const res = await fetch(`/api/public/boleta?${query.toString()}`, { cache: "no-store" });
        const json = (await res.json()) as BoletaResponse;
        if (!res.ok || !json.success) throw new Error(json.message || "No fue posible consultar la boleta.");
        if (live) setData(json);
      } catch (err) {
        if (live) setError(err instanceof Error ? err.message : "No fue posible consultar la boleta.");
      } finally {
        if (live) setLoading(false);
      }
    }

    void cargar();
    return () => { live = false; };
  }, [params]);

  if (loading) return <main className="flex min-h-screen items-center justify-center bg-[#F2EDE4] p-5 text-[#1A1A1A]"><p className="text-lg font-semibold">Consultando boleta...</p></main>;
  if (error || !data?.boleta || !data.proyecto) return <main className="flex min-h-screen items-center justify-center bg-[#F2EDE4] p-5"><div className="w-full max-w-lg rounded-3xl border border-red-200 bg-white p-8 text-center text-red-700 shadow-sm"><h1 className="text-2xl font-bold">No encontramos esta boleta</h1><p className="mt-3">{error}</p></div></main>;

  const { boleta, proyecto, vendedor } = data;
  return (
    <BoletaVirtual empresaId={params.get("id") || ""} boletaId={params.get("numero") || ""} proyectoId={params.get("proyecto") || ""}
      proyecto={proyecto.nombre} poster={proyecto.flyer_url} numero={boleta.numero}
      estado={boleta.estado} nombre={boleta.nombre_cliente} ciudad={boleta.ciudad_cliente} telefono={boleta.telefono_cliente}
      vendedor={vendedor?.nombre} contacto={vendedor?.telefono} precio={proyecto.precio_boleta}
      pagado={boleta.valor_pagado} saldo={boleta.saldo_pendiente} />
  );
}
