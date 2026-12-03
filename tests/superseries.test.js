/* Superseries: dos ejercicios en un bloque, alternando, y el descanso al
   terminar la pareja. Si se descansa entre los dos, no es una superserie. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp, sinAdaptacion } = require("./ayuda");

describe("Superseries", () => {
  let app;
  before(async () => {
    app = await abrirApp("2026-12-03T07:00:00");
    await sinAdaptacion(app.pagina);
    await app.pagina.click("#btnEmpezar");
    await app.pagina.waitForSelector(".exset");
  });
  after(async () => { await app.cerrar(); });

  test("los dos ejercicios de la pareja van en la misma tarjeta", async () => {
    const tarjetas = await app.pagina.$$eval("#screen-sesion .card", (cards) =>
      cards.map((c) => c.querySelectorAll(".exname").length));
    assert.ok(tarjetas.includes(2), "alguna tarjeta tiene que llevar dos ejercicios");
    assert.match(await app.pagina.textContent("#screen-sesion"), /Superserie/);
  });

  test("marcar la serie del primero no arranca el descanso", async () => {
    await app.pagina.click('.chk[data-ex="2"][data-set="0"]');   // extensión de cuádriceps
    await app.pagina.waitForTimeout(200);
    assert.equal(await app.pagina.isVisible("#resttimer"), false,
      "entre los dos de la pareja no se descansa");
  });

  test("marcar la del segundo sí, con el descanso de la pareja", async () => {
    await app.pagina.click('.chk[data-ex="3"][data-set="0"]');   // curl femoral
    await app.pagina.waitForTimeout(200);
    assert.ok(await app.pagina.isVisible("#resttimer"));
    assert.match(await app.pagina.textContent("#resttimer"), /Descanso: 1:15/);
  });

  test("un ejercicio suelto sí arranca su descanso", async () => {
    await app.pagina.click("#skipRest");
    await app.pagina.click('.chk[data-ex="1"][data-set="0"]');   // prensa
    await app.pagina.waitForTimeout(200);
    assert.match(await app.pagina.textContent("#resttimer"), /Descanso: 2:30/);
    await app.pagina.click("#skipRest");
  });

  test("si uno de los dos se salta, el otro deja de ser superserie", async () => {
    await app.pagina.click('[data-saltar="3"]');
    await app.pagina.waitForSelector("#mSaltar");
    await app.pagina.click("#mSaltar");
    await app.pagina.waitForTimeout(300);
    const quedan = await app.pagina.evaluate(() =>
      state.sesionActual.ejercicios.filter((e) => e.superserie === "A1").length);
    assert.equal(quedan, 0, "sin pareja no hay con quién alternar");
    await app.pagina.click('.chk[data-ex="2"][data-set="1"]');
    await app.pagina.waitForTimeout(200);
    assert.ok(await app.pagina.isVisible("#resttimer"), "ahora descansa como uno normal");
  });

  test("el modo rápido deja los cuatro primeros bloques enteros", async () => {
    await app.pagina.evaluate(() => { state.sesionActual = null; });
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.click("#btnEmpezar");
    await app.pagina.waitForSelector(".exset");
    await app.pagina.click("#btnRapido");
    await app.pagina.waitForTimeout(250);
    // gemelo, prensa, la superserie entera (dos) y el jalón.
    assert.equal((await app.pagina.$$(".exname")).length, 5);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
