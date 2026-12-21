import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { ticketCsv } from "../lib/boletas-export.ts";

const company = "00000000-0000-4000-8000-000000000001";
const project = "00000000-0000-4000-8000-000000000002";
const header = "Número,Nombre del cliente,Dirección del cliente,Teléfono del cliente,Vendedor nombre";

function loadModule(path, mocks) {
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const result = {};
  new Function("require", "exports", outputText)((key) => mocks[key], result);
  return result;
}

async function download(role, mode = "") {
  let reads = 0;
  const db = {

    from(table) {
      const filters = {};
      let fields = "";
      return {
        select(value) { fields = value; return this; },
        eq(key, value) { filters[key] = value; return this; },
        order(key, options) {
          assert.equal(key, "numero");
          assert.deepEqual(options, { ascending: true });
          return this;
        },
        maybeSingle() {
          assert.equal(filters.id, project);

          return { data: { id: project, empresa_id: company, slug: "prueba" } };
        },
        range(start, end) {
          reads++;
          assert.equal(table, "boletas");
          assert.deepEqual(filters, { empresa_id: company, proyecto_id: project });
          assert.doesNotMatch(fields, /email|comprobante|\*/);
          const data = Array.from({ length: Math.min(10000 - start, end - start + 1, 637) }, (_, index) => ({
            numero: String(start + index).padStart(4, "0"), nombre_cliente: 'María, "Sol"',
            direccion_cliente: fields.includes("direccion_cliente") ? "Calle 1" : null,
            telefono_cliente: "+573000000000", vendedor_nombre: "Equipo",
          }));
          return { overrideTypes() {
            if (mode === "legacy" && fields.includes("direccion_cliente")) {
              return { error: { code: "42703", message: "column boletas.direccion_cliente does not exist" } };
            }
            return mode === "failure" && start > 0 ? { error: true } : { data };
          } };
        },
      };
    },
  };
  const mocks = {
    "server-only": {},
    "@/lib/boletas-export": { ticketCsv },
    "@/lib/supabase-admin": { supabaseAdmin: db },
    "@/lib/admin-auth": { getCurrentAdminSession: () => role ? {
      rol: role, empresa_id: mode === "foreign" ? "other" : company,
    } : null },
  };
  mocks["@/lib/require-admin"] = loadModule("lib/require-admin.ts", mocks);
  const route = loadModule("app/api/admin/proyectos/[proyectoId]/boletas/exportar/route.ts", mocks);
  const response = await route.GET(new Request("https://example.test/?estado=Pagado&page=4"),
    { params: Promise.resolve({ proyectoId: project }) });
  return { response, reads };
}

test("CSV completo, orden y aislamiento del proyecto", async () => {
  const { response } = await download("empresa_admin");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control") || "", /no-store/);
  assert.match(response.headers.get("content-disposition") || "", /boletas-prueba.csv/);
  const lines = (await response.text()).trimEnd().split("\r\n");
  assert.equal(lines.length, 10001);
  assert.equal(lines[0], header);
  assert.equal(lines[1], '"0000","María, ""Sol""","Calle 1","+573000000000","Equipo"');
  assert.match(lines[10000], /^"9999",/);
  assert.equal((await download("super_admin")).response.status, 200);
});

test("denegar antes de consultar las boletas", async () => {
  for (const [role, mode] of [[""], ["vendedor"], ["oficina_admin"], ["empresa_admin", "foreign"]]) {
    const { response, reads } = await download(role, mode);
    assert.equal(response.status, role ? 403 : 401);
    assert.equal(reads, 0);
  }
});

test("no devolver un archivo parcial al fallar una página", async () => {
  const { response } = await download("super_admin", "failure");
  assert.equal(response.status, 500);
  assert.equal(await response.text(), "");
});

test("nulos, saltos de línea, fórmulas y proyecto vacío", async () => {
  const csv = await ticketCsv("x", async start => start ? [] : [{ numero: "7", nombre_cliente: "=1+2",
    direccion_cliente: "Piso 1\nApto 2", telefono_cliente: null, vendedor_nombre: " @dato" }]);
  assert.equal(await csv.text(), header + "\r\n" + '"0007","\'=1+2","Piso 1\nApto 2","","\' @dato"\r\n');
  assert.equal(await (await ticketCsv("x", async () => [])).text(), header + "\r\n");
});

test("la base sin columna de dirección no pierde las demás columnas", async () => {
  const { response } = await download("empresa_admin", "legacy");
  assert.equal(response.status, 200);
  assert.match(await response.text(), /"0000","María, ""Sol""","","\+573000000000","Equipo"/);
});
