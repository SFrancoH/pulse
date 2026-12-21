"use client";

import { useState } from "react";

export default function RevisarReservas({ endpoint, desde }: { endpoint: string; desde: string }) {
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [numeros, setNumeros] = useState<string[]>([]);

  async function revisar() {
    if (ocupado) return;
    setOcupado(true);
    setMensaje("");
    window.dispatchEvent(new Event("pulse:consultar-pendientes"));
    try {
      const res = await fetch(endpoint + "?since=" + encodeURIComponent(desde), { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success || !Array.isArray(data.reservas)) throw new Error();
      const recientes = data.reservas.map((r: { numero: string }) => r.numero);
      setNumeros(recientes);
      setMensaje(recientes.length ? "Reservas recientes: " + recientes.join(" · ") : "Sin reservas nuevas desde que abriste la página.");
    } catch {
      setMensaje("No se pudieron consultar las reservas. Inténtalo de nuevo.");
    } finally {
      setOcupado(false);
    }
  }

  return <div className="flex flex-wrap items-center justify-center gap-2">
    <button type="button" className="min-h-11 px-4 font-semibold underline" disabled={ocupado}
      onClick={() => void revisar()}>{ocupado ? "Consultando…" : "Revisar reservas y alertas"}</button>
    <span role="status">{mensaje}</span>
    {numeros.length > 0 && <button type="button" className="min-h-11 px-4 underline"
      onClick={() => window.location.reload()}>Recargar página</button>}
  </div>;
}
