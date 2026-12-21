"use client";

import { useEffect, useState } from "react";
import { javierTicketUrl, verificationQrOptions } from "@/lib/boleta-qr";
import styles from "./ticket.module.css";

type Props = {
  empresa?: string;
  empresaId: string;
  boletaId: string;
  proyectoId: string;
  proyecto: string;
  poster?: string | null;
  numero: string;
  estado: string;
  nombre?: string | null;
  ciudad?: string | null;
  telefono?: string | null;
  vendedor?: string | null;
  contacto?: string | null;
  precio: number | null;
  pagado: number;
  saldo: number | null;
};

const currency = new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 });
const estados: Record<string,string> = {
  pagado: "Pagada", abonado: "Abonada", debe: "Reservada", reservado: "Reservada",
  disponible: "Disponible", asignada: "Asignada a vendedor", cancelado: "Cancelada",
};

// El afiche de venta y la plantilla de impresión tienen proporciones distintas.
const plantillas = new Map([
  ["z6D7TmXDOdu2At3H4Tqy_gran_combo_dorado", "https://files.leadconnectorhq.com/file/6b241d34bb6d5c7179265e22/gran-combo-dorado-javier-toyotas.png"],
]);

export default function BoletaVirtual(props: Props) {
  const { empresaId, boletaId, empresa, proyecto, proyectoId, numero, precio, pagado, saldo } = props;
  const plantilla = plantillas.get(proyectoId);
  const [failed, setFailed] = useState<string[]>([]);
  const flyer = [plantilla, props.poster].find(src => src && !failed.includes(src) && /^https:\/\//i.test(src));
  const seller = props.vendedor || "Oficina";
  const buyer = { city: props.ciudad?.trim(), name: props.nombre?.trim(), phone: props.telefono?.trim() };
  const contacto = props.contacto?.replace(/\D/g, "");
  const estado = estados[props.estado.toLowerCase()] ?? props.estado;
  const [codes, setCodes] = useState<{url: string; qr: string; barcodeUrl: string}>();
  useEffect(() => {
    let live = true;
    const actual = new URL(window.location.pathname, window.location.origin);
    if (actual.pathname.replace(/\/$/, "") === "/boleta") {
      actual.search = new URLSearchParams({ id: empresaId, proyecto: proyectoId, numero: boletaId }).toString();
    }
    const url = javierTicketUrl(empresaId, proyectoId, boletaId) ?? actual.href;
    async function generar() {
      const [qr, barcodeUrl] = await Promise.all([
        import("qrcode").then(mod => mod.default.toDataURL(url, verificationQrOptions)).catch(() => ""),
        import("bwip-js/browser").then(mod => {
          const svg = mod.default.toSVG({ bcid: "code128", text: numero, scale: 4, height: 11,
            paddingwidth: 10, includetext: true, textxalign: "center", backgroundcolor: "FFFFFF" });
          return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        }).catch(() => ""),
      ]);
      if (live) setCodes({ url, qr, barcodeUrl });
    }
    void generar();
    return () => { live = false; };
  }, [numero, proyectoId, empresaId, boletaId]);
  const { url, qr, barcodeUrl } = codes ?? { url: "", qr: "", barcodeUrl: "" };
  return (
    <main className={styles.screen}>
      <article className={styles.ticket} aria-label={`Boleta ${numero} de ${proyecto}`}>
        <div className={styles.art}>
          <div className={styles.placeholder} aria-hidden="true">
            <span>{empresa || "Boleta oficial"}</span>
            <strong>{proyecto}</strong>
            <span>{estado}</span>
          </div>
          {flyer && <img src={flyer} alt="" referrerPolicy="no-referrer"
            className={flyer === plantilla ? styles.flyer : styles.poster}
            onError={() => setFailed(list => [...list, flyer])} />}
          <div className={styles.name} aria-hidden="true">{buyer.name || "—"}</div>
          <div className={styles.city} aria-hidden="true">{buyer.city || "—"}</div>
          <div className={styles.phone} aria-hidden="true">{buyer.phone || "—"}</div>
          <div className={styles.seller} aria-hidden="true">{seller}</div>
          <div className={styles.number} aria-hidden="true">{numero}</div>
          {barcodeUrl && <>
          <div className={styles.barcode}>
            <img src={barcodeUrl} alt={`Código de barras de la boleta ${numero}`} />
          </div>
          <div className={styles.stubBarcode} aria-hidden="true">
            <img src={barcodeUrl} alt="" />
          </div>
          </>}
          {url && <a className={styles.qr} href={url} target="_blank" rel="noopener noreferrer" aria-label="Enlace de verificación de la boleta">
            {qr ? <img src={qr} alt="QR de verificación" /> : <span>Ver boleta</span>}
          </a>}
        </div>

        <section className={styles.details} aria-label="Datos de la boleta">
          <div className={styles.summary}>
            <div>
              <p>{empresa && empresa + " · "}{proyecto}</p>
              <h1>Boleta {numero}</h1>
            </div>
            <strong>{estado}</strong>
          </div>
          <dl>
            <div><dt>Comprador</dt><dd>{buyer.name || "—"}</dd></div>
            <div><dt>Valor de la boleta</dt><dd>{precio == null ? "—" : currency.format(precio)}</dd></div>
            <div><dt>Ciudad</dt><dd>{buyer.city || "—"}</dd></div>
            <div><dt>Teléfono</dt><dd>{buyer.phone || "—"}</dd></div>
            <div><dt>Vendedor</dt><dd>{seller}
              {contacto && <><br /><a href={"https://wa.me/" + contacto} target="_blank" rel="noreferrer">WhatsApp · {props.contacto}</a></>}
            </dd></div>
            <div><dt>Valor pagado</dt><dd>{currency.format(pagado)}</dd></div>
            <div><dt>Saldo pendiente</dt><dd>{saldo == null ? "—" : currency.format(saldo)}</dd></div>
          </dl>
          {url && (
            <div className={styles.verification}>
              <a href={url} target="_blank" rel="noopener noreferrer">
                {qr && <img src={qr} alt="QR de verificación ampliado" width={342} height={342} />}
                <span>Abrir boleta para verificar</span>
              </a>
            </div>
          )}
        </section>
      </article>
    </main>
  );
}
