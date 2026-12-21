import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

for (const file of ["ProyectoVentaReservaClient", "ProyectoVentaReservaLegacyClient"]) {
  test(file + " abre una nueva reserva sin datos del comprador anterior", () => {
    const source = readFileSync(new URL("../components/" + file + ".tsx", import.meta.url), "utf8");
    const open = source.match(/function abrirReserva\(\) \{[\s\S]*?\n  \}/)[0];
    const state = { FirstName: "Ana", Phone: "123", City: "Cali" };
    const context = { seleccionados: ["0001"], reservationEndpoint: "/test", formularioCompraUrl: "/test" };
    for (const [, key] of open.matchAll(/set(\w+)\(/g)) {
      context["set" + key] = value => { state[key] = value; };
    }
    vm.runInNewContext(open + "\nabrirReserva()", context);
    assert.equal(state.ModalAbierto, true);
    assert.deepEqual([state.FirstName, state.Phone, state.City], ["", "", ""]);
    assert.deepEqual(context.seleccionados, ["0001"]);
  });
}
