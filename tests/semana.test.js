/* La semana en HOY: cuántas sesiones llevas de las que tocan, en qué días
   cayeron y la media de las últimas cuatro semanas. Ya no hay días fijos
   que cumplir ni nada que "se haya dejado atrás". */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp, sembrarSesiones } = require("./ayuda");

describe("La semana en HOY", () => {
  let app;
  before(async () => { app = await abrirApp("2026-12-03T19:00:00"); });  // jueves
  after(async () => { await app.cerrar(); });

  test("sin entrenar aún, dice cuántas faltan", async () => {
    const texto = await app.pagina.textContent("#screen-hoy");
    assert.match(texto, /0\s*de 3/);
    assert.match(texto, /Faltan 3\. La próxima es la A/);
  });

  test("cuenta lo hecho desde el lunes y marca el día con su letra", async () => {
    await sembrarSesiones(app.pagina, [
      { fecha: "2026-11-30", nombre: "SESIÓN A", diaKey: "A",
        ejercicios: [{ ejercicioId: "prensa", series: [{ peso: 92.5, repes: 10 }] }] },
      { fecha: "2026-12-02", nombre: "SESIÓN B", diaKey: "B",
        ejercicios: [{ ejercicioId: "remo_barra", series: [{ peso: 35, repes: 10 }] }] }
    ]);
    await app.pagina.evaluate(() => RENDERERS.hoy());

    assert.match(await app.pagina.textContent("#screen-hoy"), /2\s*de 3/);
    const dias = await app.pagina.$$eval(".semana .dia.hecho span", (n) => n.map((x) => x.textContent));
    assert.deepEqual(dias, ["A", "B"], "lunes la A, miércoles la B");
  });

  test("lo de la semana pasada no cuenta en la semana, pero sí en la media", async () => {
    await sembrarSesiones(app.pagina, [
      { fecha: "2026-11-26", nombre: "SESIÓN A", diaKey: "A",
        ejercicios: [{ ejercicioId: "prensa", series: [{ peso: 90, repes: 10 }] }] }
    ]);
    await app.pagina.evaluate(() => RENDERERS.hoy());
    const texto = await app.pagina.textContent("#screen-hoy");
    assert.match(texto, /2\s*de 3/);
    assert.match(texto, /Media de las últimas 4 semanas: 0,8 por semana/);
  });

  test("con las tres hechas, se nota", async () => {
    await sembrarSesiones(app.pagina, [
      { fecha: "2026-12-03", nombre: "SESIÓN A", diaKey: "A",
        ejercicios: [{ ejercicioId: "prensa", series: [{ peso: 95, repes: 10 }] }] }
    ]);
    await app.pagina.evaluate(() => RENDERERS.hoy());
    const texto = await app.pagina.textContent("#screen-hoy");
    assert.match(texto, /3\s*de 3/);
    assert.match(texto, /Semana hecha/);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
