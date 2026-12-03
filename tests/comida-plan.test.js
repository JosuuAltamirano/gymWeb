/* La comida, como se usa de verdad: cuatro cosas que meterse al cuerpo y un
   toque por cada una. Contar gramos uno a uno no se sostiene en el tiempo —
   de hecho no se usaba. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp } = require("./ayuda");

describe("Las cuatro comidas del día", () => {
  let app;
  before(async () => {
    app = await abrirApp("2026-12-03T09:00:00");
    await app.pagina.click('[data-screen="comida"]');
    await app.pagina.waitForSelector("#screen-comida.active");
  });
  after(async () => { await app.cerrar(); });

  test("salen las cuatro, sin nada marcado", async () => {
    assert.equal((await app.pagina.$$(".comida")).length, 4);
    const texto = await app.pagina.textContent("#screen-comida");
    assert.match(texto, /0 \/ 4/);
    assert.match(texto, /Batido completo/);
    assert.match(texto, /Merienda/);
  });

  test("un toque marca la comida y suma su proteína y sus kcal", async () => {
    await app.pagina.click('[data-plan="batido"]');
    await app.pagina.waitForTimeout(300);
    const texto = await app.pagina.textContent("#screen-comida");
    assert.match(texto, /1 \/ 4/);
    assert.match(texto, /48 g de 135/);
    assert.match(texto, /870 kcal de 3000/);
  });

  test("y se guarda como una comida normal, con su fila", async () => {
    const filas = await app.pagina.evaluate(() => Datos.comidasDe("2026-12-03"));
    assert.equal(filas.length, 1);
    assert.equal(filas[0].plan, "batido");
    assert.equal(filas[0].proteina, 48);
  });

  test("volver a tocarla la desmarca", async () => {
    await app.pagina.click('[data-plan="batido"]');
    await app.pagina.waitForTimeout(300);
    assert.match(await app.pagina.textContent("#screen-comida"), /0 \/ 4/);
    assert.equal(await app.pagina.evaluate(() => Datos.comidasDe("2026-12-03").length), 0);
  });

  test("las cuatro marcadas llegan al objetivo del día", async () => {
    for (const id of ["batido", "comida", "merienda", "cena"]) {
      await app.pagina.click(`[data-plan="${id}"]`);
      await app.pagina.waitForTimeout(150);
    }
    const texto = await app.pagina.textContent("#screen-comida");
    assert.match(texto, /4 \/ 4/);
    assert.match(texto, /138 g de 135/, "el plan da de sobra");
    assert.match(texto, /3000 kcal de 3000/);
  });

  test("HOY lo enseña sin tener que entrar", async () => {
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.waitForSelector("#screen-hoy.active");
    const hoy = await app.pagina.textContent("#screen-hoy");
    assert.match(hoy, /Comidas de hoy/);
    assert.match(hoy, /4 de 4 · 138 g/);
    assert.match(hoy, /Las cuatro hechas/);
  });

  test("y dice cuáles faltan", async () => {
    await app.pagina.click('[data-screen="comida"]');
    await app.pagina.click('[data-plan="cena"]');
    await app.pagina.waitForTimeout(200);
    await app.pagina.click('[data-screen="hoy"]');
    assert.match(await app.pagina.textContent("#screen-hoy"), /Falta cena/);
  });

  test("se puede marcar lo de ayer, que la cena se apunta al día siguiente", async () => {
    await app.pagina.click('[data-screen="comida"]');
    await app.pagina.click('[data-dia-comida="ayer"]');
    await app.pagina.waitForTimeout(200);
    await app.pagina.click('[data-plan="cena"]');
    await app.pagina.waitForTimeout(300);
    const ayer = await app.pagina.evaluate(() => Datos.comidasDe("2026-12-02"));
    assert.equal(ayer.length, 1);
    assert.equal(ayer[0].plan, "cena");
  });

  test("el día siguiente empieza de cero", async () => {
    await app.viajarA("2026-12-04T08:00:00");
    await app.pagina.click('[data-screen="comida"]');
    await app.pagina.waitForSelector("#screen-comida.active");
    assert.match(await app.pagina.textContent("#screen-comida"), /0 \/ 4/);
    const anteayer = await app.pagina.evaluate(() => Datos.comidasDe("2026-12-03").length);
    assert.equal(anteayer, 3, "lo de ayer sigue guardado");
  });

  test("el catálogo sigue ahí para lo que no es del plan", async () => {
    await app.pagina.click("#dCatalogo summary");
    await app.pagina.waitForTimeout(200);
    await app.pagina.click('[data-alimento="huevo"]');
    await app.pagina.waitForTimeout(300);
    const texto = await app.pagina.textContent("#screen-comida");
    assert.match(texto, /Además/);
    assert.match(texto, /Huevo/);
    assert.match(texto, /0 \/ 4/, "un huevo suelto no es una comida del plan");
    assert.match(texto, /7 g de 135/, "redondeado: el contador no es una báscula de laboratorio");
  });

  test("y la lista no se cierra sola al apuntar", async () => {
    assert.equal(await app.pagina.$eval("#dCatalogo", (d) => d.open), true);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
