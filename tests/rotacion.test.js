/* La rotación A/B. No hay días fijos: toca la que no hiciste la última vez,
   y el día lo pones tú. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp, sembrarSesiones, sinAdaptacion } = require("./ayuda");

describe("Rotación A/B", () => {
  let app;
  before(async () => { app = await abrirApp("2026-12-03T07:00:00"); });
  after(async () => { await app.cerrar(); });

  test("sin nada hecho, toca la A", async () => {
    assert.equal(await app.pagina.evaluate(() => siguienteSesion()), "A");
    assert.match(await app.pagina.textContent("#screen-hoy"), /SESIÓN A/);
    assert.match(await app.pagina.textContent("#topDay"), /TOCA A/);
  });

  test("después de una A toca la B, y después vuelve la A", async () => {
    await sembrarSesiones(app.pagina, [
      { fecha: "2026-12-03", nombre: "SESIÓN A", diaKey: "A",
        ejercicios: [{ ejercicioId: "prensa", series: [{ peso: 92.5, repes: 10 }] }] }
    ]);
    assert.equal(await app.pagina.evaluate(() => siguienteSesion()), "B");

    await sembrarSesiones(app.pagina, [
      { fecha: "2026-12-04", nombre: "SESIÓN B", diaKey: "B",
        ejercicios: [{ ejercicioId: "remo_barra", series: [{ peso: 35, repes: 10 }] }] }
    ]);
    assert.equal(await app.pagina.evaluate(() => siguienteSesion()), "A");
  });

  test("las sesiones antiguas, de días fijos, no deciden qué toca", async () => {
    const limpia = await abrirApp("2026-12-03T07:00:00");
    try {
      await sembrarSesiones(limpia.pagina, [
        { fecha: "2026-11-24", nombre: "EMPUJE", diaKey: "martes", modo: "normal",
          ejercicios: [{ ejercicioId: "press_banca", series: [{ peso: 40, repes: 8 }] }] }
      ]);
      assert.equal(await limpia.pagina.evaluate(() => siguienteSesion()), "A");
      assert.deepEqual(limpia.errores, []);
    } finally { await limpia.cerrar(); }
  });

  test("cualquier día vale: no hay días de descanso que bloqueen el botón", async () => {
    await app.viajarA("2026-12-09T22:30:00");   // miércoles por la noche
    assert.ok(await app.pagina.$("#btnEmpezar"));
    assert.match(await app.pagina.textContent("#screen-hoy"), /Empezar sesión/);
  });

  test("la B alterna el press y el remo cada vez que se hace", async () => {
    const limpia = await abrirApp("2026-12-03T07:00:00");
    try {
      await sinAdaptacion(limpia.pagina);
      const idsDeB = async () => {
        await limpia.pagina.evaluate(() => iniciarSesion("B", false));
        await limpia.pagina.waitForTimeout(250);
        return limpia.pagina.evaluate(() => state.sesionActual.ejercicios.map((e) => e.id));
      };

      let ids = await idsDeB();
      assert.ok(ids.includes("press_inclinado"), "la primera vez, el de la rutina");
      assert.ok(ids.includes("remo_barra"));

      // Se guarda esa B y se monta la siguiente.
      await limpia.pagina.evaluate(() => {
        Datos.registrarSesion(
          { fecha: "2026-12-05", nombre: "SESIÓN B", diaKey: "B", modo: "ab",
            ejercicios: 2, series: 2, rapida: false, volumen: 100, minutos: 70 },
          [{ ejercicioId: "press_inclinado", series: [{ peso: 15, repes: 8 }] },
           { ejercicioId: "remo_barra", series: [{ peso: 35, repes: 10 }] }]);
        state.sesionActual = null;
      });
      await limpia.pagina.waitForTimeout(400);

      ids = await idsDeB();
      assert.ok(ids.includes("press_militar"), "la siguiente, el otro del par");
      assert.ok(ids.includes("remo_polea"));
      assert.ok(!ids.includes("press_inclinado"));

      await limpia.pagina.evaluate(() => {
        Datos.registrarSesion(
          { fecha: "2026-12-07", nombre: "SESIÓN B", diaKey: "B", modo: "ab",
            ejercicios: 2, series: 2, rapida: false, volumen: 100, minutos: 70 },
          [{ ejercicioId: "press_militar", series: [{ peso: 12.5, repes: 8 }] },
           { ejercicioId: "remo_polea", series: [{ peso: 40, repes: 10 }] }]);
        state.sesionActual = null;
      });
      await limpia.pagina.waitForTimeout(400);

      ids = await idsDeB();
      assert.ok(ids.includes("press_inclinado"), "y vuelve a cambiar");
      assert.deepEqual(limpia.errores, []);
    } finally { await limpia.cerrar(); }
  });

  test("las dos primeras semanas llevan una serie menos", async () => {
    const limpia = await abrirApp("2026-12-03T07:00:00");
    try {
      await limpia.pagina.click("#btnEmpezar");
      await limpia.pagina.waitForSelector(".exset");
      const series = await limpia.pagina.evaluate(() =>
        state.sesionActual.ejercicios.map((e) => ({ id: e.id, n: e.sets.length })));
      assert.equal(series[0].n, 3, "el gemelo baja de 4 a 3, su mínimo");
      assert.equal(series[1].n, 2, "la prensa, de 3 a 2");
      assert.match(await limpia.pagina.textContent("#screen-sesion"), /Adaptación/);

      // El día 15 ya va el plan entero.
      await limpia.pagina.evaluate(() => { state.sesionActual = null; });
      await limpia.viajarA("2026-12-18T07:00:00");
      await limpia.pagina.click("#btnEmpezar");
      await limpia.pagina.waitForSelector(".exset");
      const enteras = await limpia.pagina.evaluate(() =>
        state.sesionActual.ejercicios.map((e) => e.sets.length));
      assert.deepEqual(enteras.slice(0, 2), [4, 3]);
      assert.deepEqual(limpia.errores, []);
    } finally { await limpia.cerrar(); }
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
