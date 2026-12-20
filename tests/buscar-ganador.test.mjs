import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createRequire} from "node:module";
import ts from "typescript";

const requireModule = createRequire(import.meta.url);
const source = readFileSync("app/api/admin/proyectos/[proyectoId]/buscar-ganador/route.ts","utf8");
const {outputText} = ts.transpileModule(source, {compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,
}});

function fixture(allowed=true) {
  const project = {id:"sorteo",empresa_id:"empresa"};
  const rows = [
    {id:"otro",empresa_id:"otra",proyecto_id:"sorteo",numero:"0000"},
    {id:"otro",empresa_id:"empresa",proyecto_id:"otro",numero:"0000"},
    {id:"oficina",empresa_id:"empresa",proyecto_id:"sorteo",numero:"0000",vendedor_user_id:null},
    {id:"venta",empresa_id:"empresa",proyecto_id:"sorteo",numero:"1234",vendedor_user_id:"u"},
  ];
  const db = {from(table) {
    assert.ok(allowed);
    assert.equal(table,"boletas");
    let matches = rows;
    return {
      select(cols){assert.equal(cols,"id");return this;},
      eq(key,value){matches=matches.filter(row=>row[key]===value);return this;},
      maybeSingle(){return {data:matches[0],error:matches.length>1};},
    };
  }};
  const mocks = {
    "@/lib/require-admin":{requireProjectManagerAccess:async(pid)=>{
      assert.equal(pid,project.id);
      return allowed?{proyecto:project}:{error:new Response(null,{status:403})};
    }},
    "@/lib/supabase-admin":{supabaseAdmin:db},
  };
  const mod = {};
  new Function("require","exports",outputText)((name)=>mocks[name]??requireModule(name),mod);
  return (numero)=>mod.GET(new Request("https://example.test/?numero="+numero),
    {params:Promise.resolve({proyectoId:"sorteo"})});
}

test("Localiza oficina y vendedor dentro del proyecto y conserva los ceros", async ()=>{
  const get=fixture();
  for(const [numero,id] of [["0000","oficina"],["1234","venta"]]){
    const result=await get(numero);
    assert.equal(result.status,200);
    assert.deepEqual(await result.json(),{url:"/boleta?id=empresa&proyecto=sorteo&numero="+id});
  }
  assert.equal((await get("0001")).status,404);
  assert.equal((await get("1e03")).status,400);
  assert.equal((await fixture(false)("0000")).status,403);
});
