"use client";

import { useState } from "react";

export default function DownloadTicketsCsv({ url }: { url: string }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function download() {
    setBusy(true);
    setFailed(false);
    try {
      const response = await fetch(url, { cache: "no-store", redirect: "error" });
      if (!response.ok || !response.headers.get("content-type")?.startsWith("text/csv")) {
        throw new Error("CSV");
      }
      const file = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = file;
      link.download = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "boletas.csv";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(file), 30000);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className="rounded-xl border border-[#1A1A1A] bg-white px-4 py-3 font-semibold disabled:opacity-50" disabled={busy}
      onClick={download} title="Descargar todas las boletas del proyecto sin aplicar filtros">
      {busy ? "Preparando CSV…" : "Descargar CSV"}
    </button>
    {failed && <span role="alert">No se pudo descargar el CSV. Revisa tu acceso e inténtalo de nuevo.</span>}
  </>;
}
