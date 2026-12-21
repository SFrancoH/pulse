"use client";

import { copiarEnlaceBoleta } from "@/lib/copiar-boleta";
import { useEffect, useMemo, useState } from "react";
import ColombiaCitySelector from "@/components/ColombiaCitySelector";

const MAX_SELECCION = 10;
const PAGE_SIZE = 1000;

type Boleta = { id: string; numero: string };
type PasoModal = "datos" | "confirmacion" | "exito" | "expirada";
type BoletaConfirmada = {boleta_id:string;numero:string;comprobante_url:string|null};

type Props = {
  empresaNombre: string;
  proyectoNombre: string;
  precioBoleta: number;
  boletas: Boleta[];
  proyectoId?: string;
  boletasEndpoint?: string;
  reservationEndpoint?: string;
  officeWhatsappUrl?: string;
};

type BoletasResponse = {
  success: boolean;
  message?: string;
  boletas?: Boleta[];
  search_status?: "allowed" | "office" | "not_found";
  page?: number;
  total?: number;
};

type ReservaResponse = {
  success: boolean;
  message?: string;
  code?: string;
  holdToken?: string;
  expiresAt?: string;
  reservadas?: string[];
  noDisponibles?: string[];
  confirmadas?: string[];
  confirmadas_detalle?: BoletaConfirmada[];
  liberadas?: string[];
};

function formatearCOP(valor: number) {
  return "$" + Number(valor || 0).toLocaleString("es-CO");
}

function normalizarNumero(value: string) {
  const limpio = value.replace(/\D/g, "");
  return limpio ? limpio.padStart(4, "0").slice(-4) : "";
}

function normalizarContiene(value: string) {
  return value.replace(/\D/g, "").slice(0, 4);
}

function normalizarTelefono(value: string) {
  const limpio = value.replace(/\D/g, "");
  if (!limpio) return "";
  if (limpio.length === 10) return `+57${limpio}`;
  if (limpio.startsWith("57") && limpio.length === 12) return `+${limpio}`;
  return `+${limpio}`;
}

function mezclarBoletas(lista: Boleta[]) {
  const copia = [...lista];
  for (let index = copia.length - 1; index > 0; index--) {
    const aleatorio = Math.floor(Math.random() * (index + 1));
    [copia[index], copia[aleatorio]] = [copia[aleatorio], copia[index]];
  }
  return copia;
}

export default function ProyectoVentaReservaClient({
  empresaNombre,
  proyectoNombre,
  precioBoleta,
  boletas: iniciales,
  proyectoId,
  boletasEndpoint,
  reservationEndpoint,
  officeWhatsappUrl,
}: Props) {
  const endpoint = boletasEndpoint || (proyectoId ? `/api/proyectos/${proyectoId}/boletas-disponibles` : "");
  const [seleccionados, setSeleccionados] = useState<string[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [busquedaContiene, setBusquedaContiene] = useState("");
  const [boletasPagina, setBoletasPagina] = useState<Boleta[]>(() => mezclarBoletas(iniciales));
  const [totalDisponibles, setTotalDisponibles] = useState(iniciales.length);
  const [resultados, setResultados] = useState<Boleta[] | null>(null);
  const [tipoResultado, setTipoResultado] = useState<"exacto" | "contiene" | "suerte" | null>(null);
  const [pagina, setPagina] = useState(0);
  const [cargandoPagina, setCargandoPagina] = useState(false);
  const [toast, setToast] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [pasoModal, setPasoModal] = useState<PasoModal>("datos");
  const [avisoOficina, setAvisoOficina] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [holdToken, setHoldToken] = useState("");
  const [reservadasTemporales, setReservadasTemporales] = useState<string[]>([]);
  const [confirmadasDetalle, setConfirmadasDetalle] = useState<BoletaConfirmada[]>([]);
  const [noDisponibles, setNoDisponibles] = useState<string[]>([]);
  const [segundos, setSegundos] = useState(60);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      if (!endpoint) return;
      try {
        const res = await fetch(`${endpoint}?page=0`, { cache: "no-store" });
        const data = (await res.json()) as BoletasResponse;
        if (activo && data.success) {
          setBoletasPagina(mezclarBoletas(data.boletas || []));
          setTotalDisponibles(Number(data.total ?? data.boletas?.length ?? 0));
        }
      } catch {
        // Conserva los datos iniciales.
      }
    }
    cargar();
    return () => { activo = false; };
  }, [endpoint]);

  useEffect(() => {
    if (!modalAbierto || pasoModal !== "confirmacion" || !holdToken || reservadasTemporales.length === 0) return;
    const timer = window.setInterval(() => {
      setSegundos((actual) => Math.max(0, actual - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [modalAbierto, pasoModal, holdToken, reservadasTemporales.length]);

  useEffect(() => {
    if (procesando || pasoModal !== "confirmacion" || segundos !== 0 || !holdToken) return;
    void cancelarRetencion(true);
  }, [segundos, pasoModal, holdToken, procesando]);

  function mostrarToast(mensaje: string) {
    setToast(mensaje);
    window.setTimeout(() => setToast(""), 3500);
  }

  const totalPaginas = Math.max(1, Math.ceil(totalDisponibles / PAGE_SIZE));
  const enModoBusqueda = resultados !== null;
  const boletasVisibles = resultados ?? boletasPagina;


  const datosCompletos = Boolean(firstName.trim() && phone.trim() && city.trim());

  const textoResultado = useMemo(() => {
    if (tipoResultado === "suerte" && resultados?.[0]) return `Tu número de la suerte es ${resultados[0].numero}`;
    if (tipoResultado === "contiene") return `${resultados?.length || 0} resultados que contienen ${normalizarContiene(busquedaContiene)}`;
    if (tipoResultado === "exacto") return "Resultado de búsqueda";
    const inicio = totalDisponibles === 0 ? 0 : pagina * PAGE_SIZE + 1;
    const fin = Math.min(pagina * PAGE_SIZE + boletasPagina.length, totalDisponibles);
    return `${inicio.toLocaleString("es-CO")} a ${fin.toLocaleString("es-CO")} de ${totalDisponibles.toLocaleString("es-CO")} números disponibles`;
  }, [boletasPagina.length, busquedaContiene, pagina, resultados, tipoResultado, totalDisponibles]);

  async function refrescarDisponibles() {
    // Quitar los números ya resueltos incluso si falla la recarga.
    const ocupados = new Set([...noDisponibles, ...reservadasTemporales]);
    setSeleccionados([]);
    setBoletasPagina(prev => prev.filter(b => !ocupados.has(b.numero)));
    setResultados(prev => prev?.filter(b => !ocupados.has(b.numero)) ?? null);
    if (!endpoint) return;
    try {
      const res = await fetch(`${endpoint}?page=0`, { cache: "no-store" });
      const data = (await res.json()) as BoletasResponse;
      if (data.success) {
        setBoletasPagina(mezclarBoletas(data.boletas || []));
        setTotalDisponibles(Number(data.total ?? data.boletas?.length ?? 0));
        setPagina(0);
        setResultados(null);
        setTipoResultado(null);
        setSeleccionados([]);
        setAvisoOficina(false);
      } else {
        mostrarToast("No se pudo actualizar la lista. Vuelve a buscar el número.");
      }
    } catch {
      mostrarToast("No se pudo actualizar la lista. Vuelve a buscar el número.");
    }
  }

  async function cambiarPagina(nuevaPagina: number) {
    if (nuevaPagina < 0 || nuevaPagina >= totalPaginas || enModoBusqueda || cargandoPagina || !endpoint) return;
    try {
      setCargandoPagina(true);
      const response = await fetch(`${endpoint}?page=${nuevaPagina}`, { cache: "no-store" });
      const data = (await response.json()) as BoletasResponse;
      if (!data.success) throw new Error(data.message || "No se pudieron cargar los números.");
      setBoletasPagina(mezclarBoletas(data.boletas || []));
      setTotalDisponibles(Number(data.total ?? totalDisponibles));
      setPagina(nuevaPagina);
      setAvisoOficina(false);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      mostrarToast(error instanceof Error ? error.message : "Error cargando números.");
    } finally {
      setCargandoPagina(false);
    }
  }

  async function buscarNumero() {
    const numero = normalizarNumero(busqueda);
    if (!numero) return volverALista();
    setTipoResultado("exacto");
    setBusquedaContiene("");
    setAvisoOficina(false);
    try {
      setCargandoPagina(true);
      const response = await fetch(`${endpoint}?numero=${encodeURIComponent(numero)}`, { cache: "no-store" });
      const data = (await response.json()) as BoletasResponse;
      if (!data.success) throw new Error(data.message || "No se pudo consultar el número.");
      const encontradas = data.boletas || [];
      setResultados(encontradas);
      setAvisoOficina(data.search_status === "office");
      if (!encontradas.length) mostrarToast(`El número ${numero} no está disponible en este enlace.`);
    } catch (error) {
      setResultados([]);
      mostrarToast(error instanceof Error ? error.message : "Error consultando el número.");
    } finally {
      setCargandoPagina(false);
    }
  }

  async function buscarNumeroQueContenga() {
    const contiene = normalizarContiene(busquedaContiene);
    if (!contiene) return mostrarToast("Escribe uno o más dígitos para buscar coincidencias.");
    setTipoResultado("contiene");
    setBusqueda("");
    setAvisoOficina(false);
    try {
      setCargandoPagina(true);
      const response = await fetch(`${endpoint}?contiene=${encodeURIComponent(contiene)}`, { cache: "no-store" });
      const data = (await response.json()) as BoletasResponse;
      if (!data.success) throw new Error(data.message || "No se pudieron consultar las coincidencias.");
      setResultados(data.boletas || []);
      if (!data.boletas?.length) mostrarToast(`No hay números disponibles que contengan ${contiene}.`);
    } catch (error) {
      setResultados([]);
      mostrarToast(error instanceof Error ? error.message : "Error consultando coincidencias.");
    } finally {
      setCargandoPagina(false);
    }
  }

  function probarSuerte() {
    if (!boletasPagina.length) return mostrarToast("No hay números disponibles para probar suerte.");
    const indice = Math.floor(Math.random() * boletasPagina.length);
    setResultados([boletasPagina[indice]]);
    setTipoResultado("suerte");
    setBusqueda("");
    setBusquedaContiene("");
  }

  function volverALista() {
    setResultados(null);
    setTipoResultado(null);
    setBusqueda("");
    setBusquedaContiene("");
    setAvisoOficina(false);
  }

  function toggleNumero(numero: string) {
    setSeleccionados((actuales) => {
      if (actuales.includes(numero)) return actuales.filter((item) => item !== numero);
      if (actuales.length >= MAX_SELECCION) {
        mostrarToast(`Solo puedes seleccionar máximo ${MAX_SELECCION} números.`);
        return actuales;
      }
      return [...actuales, numero];
    });
  }

  function abrirReserva() {
    if (!seleccionados.length) return mostrarToast("Selecciona al menos un número.");
    if (!reservationEndpoint) return mostrarToast("No está configurado el servicio de reserva.");
    setFirstName("");
    setPhone("");
    setCity("");
    setPasoModal("datos");
    setReservadasTemporales([]);
    setConfirmadasDetalle([]);
    setNoDisponibles([]);
    setHoldToken("");
    setSegundos(60);
    setModalAbierto(true);
  }

  async function crearRetencion(e: React.FormEvent) {
    e.preventDefault();
    if (!datosCompletos) return mostrarToast("Completa nombre, teléfono y ciudad.");
    try {
      setProcesando(true);
      const res = await fetch(reservationEndpoint!, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "hold", numeros: seleccionados, first_name: firstName.trim(), phone: normalizarTelefono(phone), city: city.trim() }),
      });
      const data = (await res.json()) as ReservaResponse;
      // Core responde 409 cuando no queda ninguna. PULSE devuelve un lote vacío con éxito.
      const agotadas = res.status === 409 && Array.isArray(data.reservadas)
        && !data.reservadas.length && Array.isArray(data.noDisponibles);
      if ((!res.ok || !data.success) && !agotadas) throw new Error(data.message || "No se pudo comprobar la disponibilidad.");
      if (!Array.isArray(data.reservadas) || (data.reservadas.length && !data.holdToken)) {
        throw new Error("No se pudo verificar el apartado. Inténtalo nuevamente.");
      }
      const apartadas = data.reservadas;
      setReservadasTemporales(apartadas);
      setNoDisponibles(seleccionados.filter(n => !apartadas.includes(n)));
      setHoldToken(apartadas.length ? data.holdToken! : "");
      setSegundos(60);
      setPasoModal("confirmacion");
    } catch (error) {
      mostrarToast(error instanceof Error ? error.message : "Error reservando temporalmente.");
    } finally {
      setProcesando(false);
    }
  }

  async function cancelarRetencion(expirada = false) {
    if (!reservationEndpoint || !holdToken || !reservadasTemporales.length) {
      setModalAbierto(false);
      return;
    }
    try {
      setProcesando(true);
      await fetch(reservationEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel", numeros: reservadasTemporales, hold_token: holdToken }),
      });
    } finally {
      setProcesando(false);
      setHoldToken("");
      setReservadasTemporales([]);
      await refrescarDisponibles();
      if (expirada) {
        setPasoModal("expirada");
        setModalAbierto(true);
      } else {
        setModalAbierto(false);
      }
    }
  }

  async function confirmarRetencion() {
    if (!reservationEndpoint || !holdToken || !reservadasTemporales.length) return;
    try {
      setProcesando(true);
      const res = await fetch(reservationEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "confirm", numeros: reservadasTemporales, hold_token: holdToken }),
      });
      const data = (await res.json()) as ReservaResponse;
      if (data.code === "RESERVA_EXPIRADA" || (!data.success && res.status === 409)) {
        setPasoModal("expirada");
        setHoldToken("");
        setReservadasTemporales([]);
        await refrescarDisponibles();
        return;
      }
      if (!res.ok || !data.success || !Array.isArray(data.confirmadas)) {
        throw new Error("No pudimos verificar la confirmación. Revisa el estado antes de repetirla.");
      }
      const confirmadas = data.confirmadas;
      setNoDisponibles(seleccionados.filter(n => !confirmadas.includes(n)));
      if (!confirmadas.length) {
        setHoldToken("");
        setReservadasTemporales([]);
        return;
      }
      setReservadasTemporales(confirmadas);
      setSeleccionados(confirmadas);
      window.dispatchEvent(new Event("pulse:consultar-pendientes"));
      setHoldToken("");
      setConfirmadasDetalle(data.confirmadas_detalle || []);
      setPasoModal("exito");
    } catch (error) {
      mostrarToast(error instanceof Error ? error.message : "No se pudo confirmar la reserva.");
    } finally {
      setProcesando(false);
    }
  }

  const resumenReserva = (
    <div role="status" className="space-y-2 text-center">
      <p className="font-bold text-green-800">Reservados para ti</p>
      <p className="text-xl font-bold">{reservadasTemporales.join(" · ")}</p>
      {noDisponibles.length > 0 && <p className="rounded-xl bg-red-50 p-3 text-red-800">
        No se reservaron para ti <strong>{noDisponibles.join(" · ")}</strong>
      </p>}
    </div>
  );

  async function cerrarModal() {
    if (procesando) return;
    if (pasoModal === "confirmacion" && !reservadasTemporales.length) {
      setProcesando(true);
      setSeleccionados([]);
      await refrescarDisponibles();
      setProcesando(false);
      setModalAbierto(false);
      return;
    }
    if (pasoModal === "confirmacion" && holdToken) {
      await cancelarRetencion(false);
      return;
    }
    setModalAbierto(false);
    if (pasoModal === "exito") await refrescarDisponibles();
  }

  return (
    <main id="pulse-venta-root" className="overflow-x-hidden bg-[#F2EDE4] pb-36 text-[#1A1A1A]">
      <div className="sticky top-0 z-50 border-b border-[#E0D9CE] bg-white px-5 py-3 max-[932px]:px-3">
        <div className="mx-auto flex max-w-[1100px] items-center justify-center gap-3 max-[932px]:flex-col">
          <div className="rounded-md bg-[#E8620A] px-6 py-2 text-[22px] font-semibold text-white max-[932px]:w-full max-[932px]:rounded-xl max-[932px]:py-3 max-[932px]:text-center max-[932px]:text-[28px]">{formatearCOP(precioBoleta)}</div>
          <div className="grid w-full max-w-3xl grid-cols-1 gap-2">
            <div className="flex w-full gap-2 max-[932px]:flex-col">
              <input value={busqueda} onChange={(e) => setBusqueda(e.target.value.replace(/\D/g, "").slice(0, 4))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void buscarNumero(); } }} placeholder="Buscar número exacto... Ej: 5555" className="w-full rounded-md border border-[#E0D9CE] bg-[#F2EDE4] px-4 py-2.5 outline-none focus:border-[#E8620A] max-[932px]:rounded-xl max-[932px]:py-4 max-[932px]:text-lg" />
              <button type="button" onClick={() => void buscarNumero()} disabled={cargandoPagina} className="rounded-xl bg-[#1A1A1A] px-5 py-3 font-semibold text-white disabled:opacity-50">Buscar</button>
            </div>
            <div className="flex w-full gap-2 max-[932px]:flex-col">
              <input value={busquedaContiene} onChange={(e) => setBusquedaContiene(e.target.value.replace(/\D/g, "").slice(0, 4))} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void buscarNumeroQueContenga(); } }} placeholder="Buscar número que contenga... Ej: 26" className="w-full rounded-md border border-[#E0D9CE] bg-white px-4 py-2.5 outline-none focus:border-[#E8620A] max-[932px]:rounded-xl max-[932px]:py-4 max-[932px]:text-lg" />
              <button type="button" onClick={() => void buscarNumeroQueContenga()} disabled={cargandoPagina} className="rounded-xl bg-[#E8620A] px-5 py-3 font-semibold text-white disabled:opacity-50">Buscar coincidencias</button>
            </div>
            <button type="button" onClick={probarSuerte} disabled={cargandoPagina || !boletasPagina.length} className="rounded-xl border border-[#E8620A] bg-white px-5 py-3 font-semibold text-[#E8620A] shadow-sm disabled:opacity-50 max-[932px]:py-4 max-[932px]:text-lg">{cargandoPagina ? "Cargando números..." : "Probar suerte"}</button>
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-[1100px] px-5 pb-3 pt-6 max-[932px]:px-3">
        <p className="text-sm uppercase tracking-[3px] text-[#9A9187]">{empresaNombre}</p>
        <h1 className="mt-2 text-[32px] font-bold max-[932px]:text-[34px]">{proyectoNombre}</h1>
        <p className="mt-2 text-sm text-[#9A9187]">{textoResultado}</p>
      </section>

      <section className="mx-auto max-w-[1100px] px-4 max-[932px]:px-3">
        {boletasVisibles.length ? (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(90px,1fr))] gap-2 max-[932px]:grid-cols-2 max-[932px]:gap-3">
            {boletasVisibles.map((boleta) => {
              const seleccionado = seleccionados.includes(boleta.numero);
              return <button key={boleta.id} type="button" onClick={() => toggleNumero(boleta.numero)} className={["select-none rounded-[10px] border bg-white px-2 py-3 text-center transition hover:-translate-y-0.5 hover:border-[#E8620A] max-[932px]:rounded-[18px] max-[932px]:py-6", seleccionado ? "border-[#E8620A] bg-[#E8620A]" : "border-[#E0D9CE]"].join(" ")}><div className={["text-[26px] font-semibold max-[932px]:text-[42px]", seleccionado ? "text-white" : "text-[#1A1A1A]"].join(" ")}>{boleta.numero}</div><div className={["mt-1 text-[10px] tracking-[2px] max-[932px]:mt-2 max-[932px]:text-[13px]", seleccionado ? "text-white/80" : "text-[#9A9187]"].join(" ")}>{seleccionado ? "SELECCIONADO" : "LIBRE"}</div></button>;
            })}
          </div>
        ) : <div className="rounded-2xl border border-[#E0D9CE] bg-white p-10 text-center text-[#9A9187]">No se encontró ese número o no está disponible.</div>}

        {avisoOficina && officeWhatsappUrl && <div className="mt-5 rounded-2xl border border-[#E8620A] bg-white p-5 text-center"><p className="font-semibold">Este número está disponible, pero no está habilitado en este enlace de venta.</p><p className="mt-2 text-sm text-[#6F665C]">Si deseas reservarlo, comunícate directamente con la oficina de Javier Toyotas.</p><a href={officeWhatsappUrl} target="_blank" rel="noreferrer" className="mt-4 inline-block rounded-xl bg-[#25D366] px-5 py-3 font-semibold text-white">Hablar por WhatsApp con la oficina</a></div>}
      </section>

      <section className="mx-auto mt-6 flex max-w-[1100px] flex-wrap gap-2 px-5 pb-8 max-[932px]:flex-col max-[932px]:px-3">
        <button type="button" disabled={pagina === 0 || cargandoPagina || enModoBusqueda} onClick={() => void cambiarPagina(pagina - 1)} className="rounded-2xl border border-[#1A1A1A] bg-white px-5 py-4 text-lg font-semibold disabled:opacity-40">Ver números anteriores</button>
        <button type="button" disabled={pagina >= totalPaginas - 1 || cargandoPagina || enModoBusqueda} onClick={() => void cambiarPagina(pagina + 1)} className="rounded-2xl bg-[#E8620A] px-5 py-4 text-lg font-semibold text-white disabled:opacity-40">Ver más números</button>
        {enModoBusqueda && <button type="button" onClick={volverALista} className="rounded-2xl border border-[#E8620A] bg-white px-5 py-4 text-lg font-semibold text-[#E8620A]">Volver a lista de números</button>}
      </section>

      <div className="fixed bottom-12 left-1/2 z-[300] w-[calc(100%-24px)] max-w-[520px] -translate-x-1/2 max-[932px]:bottom-14">
        <button type="button" onClick={abrirReserva} className={["block w-full rounded-[22px] bg-[#E8620A] px-6 py-5 text-center text-[22px] font-semibold text-white shadow-[0_10px_25px_rgba(232,98,10,0.35)] transition duration-200 max-[932px]:rounded-[24px] max-[932px]:py-5 max-[932px]:text-[24px]", seleccionados.length ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"].join(" ")}>Reservar {seleccionados.length} {seleccionados.length === 1 ? "boleta" : "boletas"}</button>
      </div>

      {modalAbierto && <div className="fixed inset-0 z-[500] flex items-center justify-center bg-black/55 p-4 max-[932px]:items-end max-[932px]:p-0">
        <div className="relative max-h-[90vh] w-full max-w-[520px] overflow-visible rounded-2xl bg-white max-[932px]:max-h-[94dvh] max-[932px]:max-w-none max-[932px]:rounded-t-3xl max-[932px]:rounded-b-none">
          <div className="flex h-[60px] items-center justify-between rounded-t-2xl bg-[#1A1A1A] px-5 text-lg font-semibold text-white"><span>{pasoModal === "exito" ? "Reserva realizada" : "Confirmar reserva"}</span><button type="button" onClick={() => void cerrarModal()} disabled={procesando} className="text-3xl leading-none text-white disabled:opacity-40">×</button></div>

          {pasoModal === "datos" && <form autoComplete="off" onSubmit={crearRetencion} className="space-y-5 p-6">
            <div><h2 className="text-2xl font-bold">Tus datos</h2><p className="mt-2 text-sm text-[#6F665C]">Primero validaremos y apartaremos tus números durante 1 minuto.</p></div>
            <label className="block text-sm font-semibold">Nombre<input autoComplete="off" value={firstName} onChange={(e) => setFirstName(e.target.value)} required disabled={procesando} className="mt-2 w-full rounded-xl border border-[#D8CFC3] px-4 py-3 text-base disabled:opacity-50" placeholder="Nombre" /></label>
            <label className="block text-sm font-semibold">Teléfono<input autoComplete="off" value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" required disabled={procesando} className="mt-2 w-full rounded-xl border border-[#D8CFC3] px-4 py-3 text-base disabled:opacity-50" placeholder="Ej: 3162426712" /></label>
            <ColombiaCitySelector value={city} onChange={setCity} disabled={procesando} />
            <button type="submit" disabled={procesando || !datosCompletos} className="w-full rounded-2xl bg-[#E8620A] px-6 py-4 text-lg font-bold text-white disabled:opacity-50">{procesando ? "Validando..." : "Continuar"}</button>
          </form>}

          {pasoModal === "confirmacion" && <div className="max-h-[calc(90dvh-60px)] overflow-y-auto space-y-5 p-6">
            <h2 className="text-3xl font-bold">{reservadasTemporales.length ? "Confirma tu reserva" :
              noDisponibles.length === 1 ? "Este número ya no está disponible" : "Estos números ya no están disponibles"}</h2>
            {reservadasTemporales.length > 0 && <div>
              <p>Apartados temporalmente para ti</p>
              <strong className="text-2xl">{reservadasTemporales.join(" · ")}</strong>
            </div>}
            {noDisponibles.length > 0 && <div role="alert" className="rounded-2xl bg-red-50 p-4 text-red-800">
              <p>No disponibles para esta reserva</p>
              <strong>{noDisponibles.join(" · ")}</strong>
            </div>}
            {reservadasTemporales.length > 0 && <><p className="text-lg">¿Deseas continuar con los números disponibles?</p><div className="rounded-2xl border border-[#E0D9CE] bg-[#F7F4EF] p-4 text-center"><p className="text-sm uppercase tracking-[2px] text-[#7A7066]">Tiempo restante</p><p className="mt-1 text-3xl font-bold">{segundos === 60 ? "01:00" : "00:" + String(segundos).padStart(2, "0")}</p></div><div className="grid grid-cols-2 gap-3"><button type="button" onClick={() => void cancelarRetencion(false)} disabled={procesando} className="rounded-2xl border border-[#1A1A1A] px-5 py-4 font-bold disabled:opacity-50">Cancelar</button><button type="button" onClick={() => void confirmarRetencion()} disabled={procesando} className="rounded-2xl bg-[#E8620A] px-5 py-4 font-bold text-white disabled:opacity-50">{procesando ? "Confirmando..." : "Continuar"}</button></div></>}
            {!reservadasTemporales.length && <button type="button" onClick={() => void cerrarModal()} disabled={procesando} className="w-full rounded-2xl bg-[#1A1A1A] px-5 py-4 font-bold text-white">Aceptar</button>}
          </div>}

          {pasoModal === "expirada" && <div className="space-y-5 p-6 text-center"><div className="text-5xl">⌛</div><h2 className="text-3xl font-bold">El tiempo de reserva terminó</h2><p className="text-[#6F665C]">Los números apartados fueron liberados nuevamente. Selecciona los que quieras e inténtalo otra vez.</p><button type="button" onClick={() => setModalAbierto(false)} className="w-full rounded-2xl bg-[#E8620A] px-5 py-4 font-bold text-white">Volver a seleccionar</button></div>}

          {pasoModal === "exito" && <div className="max-h-[calc(90dvh-60px)] space-y-4 overflow-y-auto p-5">
            <div className="text-center"><div className="text-5xl text-green-600">✓</div><h2 className="mt-2 text-2xl font-bold">{noDisponibles.length ? "Reserva parcial confirmada" : "¡Reserva realizada correctamente!"}</h2><p className="mt-2 text-sm text-[#6F665C]">La reserva se registró correctamente y los datos del cliente quedaron guardados.</p><p className="mt-2 font-semibold">{firstName.trim()}</p></div>
            {resumenReserva}
            {(confirmadasDetalle.length ? confirmadasDetalle : reservadasTemporales.map(numero => ({boleta_id:numero,numero,comprobante_url:null}))).map((boleta) => (
              <div key={boleta.boleta_id} className="rounded-xl border border-[#E0D9CE] bg-[#F9F6F1] p-4">
                <div className="flex items-center justify-between gap-2"><p className="font-bold">Boleta N.º {boleta.numero}</p><span className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-800">Debe</span></div>
                {boleta.comprobante_url ? <div className="mt-3 grid grid-cols-2 gap-2">
                  <a href={boleta.comprobante_url} target="_blank" rel="noopener noreferrer" className="rounded-xl border border-[#1A1A1A] bg-white px-3 py-3 text-center text-sm font-semibold">Ver boleta</a>
                  <button type="button" onClick={async()=>{try{if(await copiarEnlaceBoleta(boleta.comprobante_url||"")) mostrarToast("Enlace de boleta copiado.");}catch{mostrarToast("No fue posible copiar el enlace.");}}} className="rounded-xl bg-[#1A1A1A] px-3 py-3 text-sm font-semibold text-white">Copiar boleta virtual</button>
                </div> : <p className="mt-3 text-sm text-[#9A342F]">Enlace de boleta no disponible.</p>}
              </div>
            ))}
            <button type="button" onClick={()=>void cerrarModal()} className="w-full rounded-2xl bg-[#E8620A] px-6 py-4 font-bold text-white">Finalizar</button>
          </div>}
        </div>
      </div>}

      {toast && <div className="fixed left-1/2 top-4 z-[999] max-w-[90vw] -translate-x-1/2 rounded-[10px] bg-[#CC3333] px-6 py-3 text-center text-sm text-white">{toast}</div>}
    </main>
  );
}
