"use client";

import { useEffect, useState } from "react";
import styles from "./ticket.module.css";

type Props = {
  empresa?: string;
  proyectoId: string;
  proyecto: string;
  poster?: string | null;
  numero: string;
  estado: string;
  nombre?: string | null;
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

function urlPublica() {
  const actual = new URL(window.location.href);
  const destino = new URL(actual.pathname, actual.origin);
  for (const key of ["id", "proyecto", "numero"]) {
    const value = actual.searchParams.get(key);
    if (value) destino.searchParams.set(key, value);
  }
  return destino.href;
}

export default function BoletaVirtual(props: Props) {
  const { empresa, proyecto, proyectoId, numero, precio, pagado, saldo } = props;
  const plantilla = plantillas.get(proyectoId);
  const [failed, setFailed] = useState<string[]>([]);
  const flyer = [plantilla, props.poster].find(src => src && !failed.includes(src) && /^https:\/\//i.test(src));
  const seller = props.vendedor || "Oficina";
  const phone = props.telefono?.replace(/\D/g, "") || "";
  const buyer = {
    name: props.nombre?.trim() ? props.nombre.trim().split(/\s+/).map(part => Array.from(part)[0] + "…").join(" ") : "",
    phone: phone.length >= 4 ? "•••• " + phone.slice(-4) : "",
  };
  const contacto = props.contacto?.replace(/\D/g, "");
  const estado = estados[props.estado.toLowerCase()] ?? props.estado;
  const [codes, setCodes] = useState<{url: string; qr: string; barcodeUrl: string}>();
  useEffect(() => {
    let live = true;
    const url = urlPublica();
    async function generar() {
      const [qr, barcodeUrl] = await Promise.all([
        import("qrcode").then(mod => mod.default.toDataURL(url, { width: 320, margin: 4 })).catch(() => ""),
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
  }, [numero, proyectoId]);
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
          <div className={styles.address} aria-hidden="true">—</div>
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
          {url && <a className={styles.qr} href={url} aria-label="Enlace de verificación de la boleta">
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
            <div><dt>Teléfono</dt><dd>{buyer.phone || "—"}</dd></div>
            <div><dt>Vendedor</dt><dd>{seller}
              {contacto && <><br /><a href={"https://wa.me/" + contacto} target="_blank" rel="noreferrer">WhatsApp · {props.contacto}</a></>}
            </dd></div>
            <div><dt>Valor pagado</dt><dd>{currency.format(pagado)}</dd></div>
            <div><dt>Saldo pendiente</dt><dd>{saldo == null ? "—" : currency.format(saldo)}</dd></div>
          </dl>
          {qr && (
            <details className={styles.mobileQr}>
              <summary>Ampliar QR de verificación</summary>
              <a href={url} aria-label="Enlace de verificación de la boleta">
                <img src={qr} alt="QR de verificación ampliado" width={320} height={320} />
              </a>
            </details>
          )}
        </section>
      </article>
    </main>
  );
}
