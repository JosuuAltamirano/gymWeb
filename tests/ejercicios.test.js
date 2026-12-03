/* Cambiar y saltar un ejercicio: se tocaban sin querer ("el botón cambiar no
   es tan táctil"), así que ahora piden confirmación y se pueden deshacer. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp, sinAdaptacion } = require("./ayuda");

describe("Cambiar y saltar", () => {
  let app;
  before(async () => {
    app = await abrirApp("2026-12-03T07:00:00");
    await sinAdaptacion(app.pagina);
    await app.pagina.click("#btnEmpezar");
    await app.pagina.waitForSelector(".exset");
  });
  after(async () => { await app.cerrar(); });

  test("los botones son grandes de verdad", async () => {
    const alto = await app.pagina.$eval('[data-saltar="0"]', (b) => b.getBoundingClientRect().height);
    assert.ok(alto >= 44, "44 px es el mínimo para no fallar el dedo: " + Math.round(alto));
  });

  test("saltar pide confirmación y se puede cancelar", async () => {
    await app.pagina.click('[data-saltar="0"]');
    await app.pagina.waitForSelector("#mSaltar");
    assert.match(await app.pagina.textContent(".sheet"), /¿Saltar Gemelo en prensa\?/);
    await app.pagina.click("#mCerrar");
    await app.pagina.waitForTimeout(200);
    const sigue = await app.pagina.evaluate(() => state.sesionActual.ejercicios[0].id);
    assert.equal(sigue, "gemelo_prensa");
  });

  test("al saltar se puede deshacer y vuelve con sus series", async () => {
    await app.pagina.click('[data-saltar="0"]');
    await app.pagina.waitForSelector("#mSaltar");
    await app.pagina.click("#mSaltar");
    await app.pagina.waitForTimeout(300);
    assert.equal(await app.pagina.evaluate(() => state.sesionActual.ejercicios[0].id), "prensa");

    await app.pagina.click("#toastRoot button");
    await app.pagina.waitForTimeout(300);
    const vuelto = await app.pagina.evaluate(() => ({
      id: state.sesionActual.ejercicios[0].id,
      series: state.sesionActual.ejercicios[0].sets.length
    }));
    assert.deepEqual(vuelto, { id: "gemelo_prensa", series: 4 });
  });

  test("cambiar ofrece primero las alternativas del hueco", async () => {
    await app.pagina.click('[data-cambiar="0"]');
    await app.pagina.waitForSelector("[data-nuevo]");
    const texto = await app.pagina.textContent(".sheet");
    assert.match(texto, /Para este hueco/);
    const primero = await app.pagina.$eval("[data-nuevo]", (b) => b.dataset.nuevo);
    assert.equal(primero, "gemelo_pie", "la alternativa del gemelo en prensa");
  });

  test("elegir uno ya es la confirmación, y también se deshace", async () => {
    await app.pagina.click('[data-nuevo="gemelo_pie"]');
    await app.pagina.waitForTimeout(300);
    assert.equal(await app.pagina.evaluate(() => state.sesionActual.ejercicios[0].id), "gemelo_pie");
    assert.match(await app.pagina.textContent("#toastRoot"), /Cambiado a Gemelo de pie/);

    await app.pagina.click("#toastRoot button");
    await app.pagina.waitForTimeout(300);
    assert.equal(await app.pagina.evaluate(() => state.sesionActual.ejercicios[0].id), "gemelo_prensa");
  });

  test("cambiar uno de una superserie deja al otro como ejercicio normal", async () => {
    await app.pagina.click('[data-cambiar="2"]');
    await app.pagina.waitForSelector("[data-nuevo]");
    await app.pagina.click('[data-nuevo="hack"]');
    await app.pagina.waitForTimeout(300);
    const etiquetas = await app.pagina.evaluate(() =>
      state.sesionActual.ejercicios.map((e) => e.superserie).filter((x) => x === "A1"));
    assert.deepEqual(etiquetas, []);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
