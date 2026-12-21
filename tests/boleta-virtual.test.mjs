import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ts from "typescript";

const require = createRequire(import.meta.url);
function render(props) {
  const src = readFileSync("app/boleta/BoletaVirtual.tsx", "utf8");
  const { outputText } = ts.transpileModule(src, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true,
  }});
  const exports = {};
  const load = name => name.endsWith(".css") || name === "@/lib/boleta-qr" ? {} : require(name);
  new Function("require", "exports", outputText)(load, exports);
  return renderToStaticMarkup(createElement(exports.default, {
    proyectoId: "demo", proyecto: "Sorteo de prueba", estado: "Abonado",
    numero: "0007", precio: 70000, pagado: 35000, saldo: 35000, ...props,
  }));
}

test("Respeta ceros, saldo, privacidad y contacto del vendedor", () => {
  const html = render({nombre: "C… E…", telefono: "•••• 1234", contacto: "+57 000 000 0000"});
  assert.match(html, /Boleta 0007/);
  assert.match(html, /Abonada/);
  assert.match(html, /35\.000/);
  assert.match(html, /•••• 1234/);
  assert.match(html, /wa\.me\/570000000000/);
  assert.doesNotMatch(html, /Cliente Ejemplo|3000001234|gran-combo-dorado/);
});

test("Mantiene el afiche propio de otros proyectos y funciona sin vendedor", () => {
  const html = render({poster: "https://example.org/afiche.png"});
  assert.match(html, /example.org\/afiche.png/);
  assert.match(html, /Oficina/);
  assert.doesNotMatch(html, /wa\.me/);
  assert.match(render({proyectoId: "z6D7TmXDOdu2At3H4Tqy_gran_combo_dorado"}), /gran-combo-dorado-javier-toyotas.png/);
});

test("El fondo de la consulta pública usa el tono de papel de PULSE", () => {
  const css = readFileSync("app/boleta/ticket.module.css", "utf8");
  assert.match(css, /\.screen\s*\{[^}]*background:\s*var\(--pulse-paper\)/);
  assert.match(css, /--pulse-paper:\s*#f2ede4;/i);
});

test("Boleta de oficina y vendedor con comprador completo", async () => {
  const { datosComprador } = await import("../lib/boleta-comprador.ts");
  for (const vendedor of ["Oficina", "Vendedor"]) {
    const ticket = {estado:"Debe", vendedor_nombre:vendedor, nombre_cliente:"Cliente Ejemplo", telefono_cliente:"+57 3000001234", ciudad_cliente:"Santa Rosa de Cabal"};
    const data = datosComprador(ticket);
    const html = render({nombre:data.nombre_cliente, telefono:data.telefono_cliente, ciudad:data.ciudad_cliente, vendedor});
    for (const field of [ticket.nombre_cliente,ticket.telefono_cliente,ticket.ciudad_cliente]) assert.ok(html.includes(field));
    assert.ok(Object.values(datosComprador({...ticket, estado:"Disponible"})).every(v => v === null));
  }
});
