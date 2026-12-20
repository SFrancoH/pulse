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
  const load = name => name.endsWith(".css") ? {} : require(name);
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

test("Los datos completos se entregan solo a la empresa autorizada o al vendedor asignado", async () => {
  const src = readFileSync("lib/boleta-comprador.ts", "utf8");
  const { outputText } = ts.transpileModule(src, { compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }});
  const mod = {};
  let session = null;
  new Function("require", "exports", outputText)(() => ({getCurrentAdminSession: async () => session}), mod);
  const ticket = {empresa_id:"a", vendedor_user_id:"1", nombre_cliente:"Cliente Ejemplo", telefono_cliente:"3000001234"};
  for (session of [null,{rol:"empresa_admin",empresa_id:"b"},{rol:"vendedor",empresa_id:"a",user_id:"2"}]) {
    const data = await mod.datosComprador(ticket);
    assert.equal(data.nombre_cliente, "C… E…");
    assert.equal(data.telefono_cliente, "•••• 1234");
  }
  for (session of [{rol:"empresa_admin",empresa_id:"a"},{rol:"vendedor",empresa_id:"a",user_id:"1"}]) {
    const data = await mod.datosComprador(ticket);
    const html = render({nombre:data.nombre_cliente,telefono:data.telefono_cliente});
    assert.match(html,/Cliente Ejemplo/);
    assert.match(html,/3000001234/);
    assert.doesNotMatch(html,/Dirección/);
  }
});
