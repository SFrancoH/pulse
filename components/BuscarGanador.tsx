"use client";

import { useId, useRef, useState } from "react";
import styles from "./BuscarGanador.module.css";

type Props = { endpoint: string; proyecto: string; className?: string };

export default function BuscarGanador({ endpoint, proyecto, className }: Props) {
  const title = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef<AbortController | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function cancel() {
    pending.current?.abort();
    pending.current = null;
    setBusy(false);
    setError("");
  }

  async function buscar(value: string) {
    if (!/^[0-9]{1,4}$/.test(value)) {
      setError("Escribe un número de hasta cuatro cifras.");
      return;
    }
    cancel();
    const request = new AbortController();
    pending.current = request;
    setBusy(true);
    try {
      const response = await fetch(endpoint + "?numero=" + value.padStart(4, "0"), {
        cache: "no-store", signal: request.signal,
      });
      if (request.signal.aborted) return;
      if (response.status === 404) {
        setError("Ese número no existe en este proyecto.");
        return;
      }
      if (!response.ok) throw new Error();
      const result = await response.json();
      if (!request.signal.aborted && dialog.current?.open) window.location.assign(result.url);
    } catch {
      if (!request.signal.aborted) setError("No pudimos consultar la boleta. Revisa tu sesión e inténtalo de nuevo.");
    } finally {
      if (pending.current === request) setBusy(false);
    }
  }

  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => {
      cancel();
      if (input.current) input.current.value = "";
      dialog.current?.showModal();
      input.current?.focus();
    }}>BUSCAR GANADOR</button>
    <dialog className={styles.lookup} ref={dialog} aria-labelledby={title} onClose={cancel}>
      <form onSubmit={e => { e.preventDefault(); if (!busy) void buscar(input.current?.value || ""); }}>
        <h2 id={title}>Buscar ganador</h2>
        <p>{proyecto}</p>
        <label>Número de boleta
          <input ref={input} type="text" inputMode="numeric" autoComplete="off" placeholder="0000"
            pattern="[0-9]{1,4}" required onChange={e => {
              cancel();
              const value = e.currentTarget.value;
              if (/^[0-9]{4}$/.test(value)) void buscar(value);
              else if (value && !/^[0-9]{1,3}$/.test(value)) setError("Escribe hasta cuatro cifras.");
            }} />
        </label>
        <div role="status">{busy ? "Buscando…" : error}</div>
        <footer>
          <button type="button" onClick={() => dialog.current?.close()}>Cancelar</button>
          <button type="submit" disabled={busy}>Ver boleta</button>
        </footer>
      </form>
    </dialog>
  </>;
}
