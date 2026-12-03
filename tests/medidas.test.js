/* Las medidas: 13 puntos, la del 3 de diciembre ya cargada, el porcentaje de
   grasa calculado y los objetivos al lado. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp } = require("./ayuda");

describe("Medidas", () => {
  let app;
  before(async () => {
    app = await abrirApp("2026-12-03T09:00:00");
    await app.pagina.click('[data-screen="progreso"]');
    await app.pagina.waitForSelector("#screen-progreso.active");
  });
  after(async () => { await app.cerrar(); });

  test("la medida del 3 de diciembre viene cargada", async () => {
    const m = await app.pagina.evaluate(() => Datos.medidas.find((x) => x.fecha === "2026-12-03"));
    assert.equal(m.cuello, 35.9);
    assert.equal(m.cintura, 84);
    assert.equal(m.muslo_alto_izq, 56);
    assert.match(m.nota, /ayunas/);
  });

  test("y solo una vez, aunque se recargue", async () => {
    await app.recargar();
    const cuantas = await app.pagina.evaluate(() =>
      Datos.medidas.filter((x) => x.fecha === "2026-12-03").length);
    assert.equal(cuantas, 1);
  });

  test("el peso de ese día no se cuela como pesaje", async () => {
    const pesajes = await app.pagina.evaluate(() => Datos.pesajes.length);
    assert.equal(pesajes, 0, "67,3 kg tras 16 h sin comer no es comparable");
  });

  test("el porcentaje de grasa sale del cuello, la cintura y la altura", async () => {
    const grasa = await app.pagina.evaluate(() =>
      grasaCorporal({ cuello: 35.9, cintura: 84 }));
    assert.equal(grasa, 16.9);
  });

  test("se ve en PROGRESO, con el aviso de que es una estimación", async () => {
    await app.pagina.click('[data-screen="progreso"]');
    await app.pagina.waitForSelector("#screen-progreso.active");
    const texto = await app.pagina.textContent("#cardMedidas");
    assert.match(texto, /16,9 %/);
    assert.match(texto, /±3/);
    assert.match(texto, /Hombros ÷ cintura: 1,33/);
    assert.match(texto, /1,57/, "el objetivo estético");
  });

  test("la tabla compara con los dos objetivos", async () => {
    const texto = await app.pagina.textContent("#cardMedidas");
    assert.match(texto, /~1 año/);
    assert.match(texto, /~4-5 años/);
    assert.match(texto, /Cintura/);
  });

  test("se guardan medidas nuevas con coma, completando las que ya había", async () => {
    await app.pagina.click("#cardMedidas details summary");
    await app.pagina.fill("#medFecha", "2027-02-15");
    await app.pagina.fill("#med_cintura", "82,5");
    await app.pagina.fill("#med_cuello", "36,4");
    await app.pagina.fill("#med_brazo_contraido_izq", "34");
    await app.pagina.click("#btnAddMedidas");
    await app.pagina.waitForTimeout(400);
    const m = await app.pagina.evaluate(() => Datos.medidas[Datos.medidas.length - 1]);
    assert.deepEqual(
      { fecha: m.fecha, cintura: m.cintura, cuello: m.cuello, brazo: m.brazo_contraido_izq },
      { fecha: "2027-02-15", cintura: 82.5, cuello: 36.4, brazo: 34 });
  });

  test("y la diferencia con la anterior se ve en la tabla", async () => {
    const texto = await app.pagina.textContent("#cardMedidas");
    assert.match(texto, /-1,5/, "la cintura ha bajado 1,5 cm");
  });

  test("la próxima medición se pone a 10 semanas", async () => {
    const prox = await app.pagina.evaluate(() => state.proximasMedidas);
    assert.equal(prox, "2027-04-26");
  });

  test("una medida antigua con 'brazo' se lee como brazo contraído", async () => {
    const v = await app.pagina.evaluate(() =>
      valorMedida({ fecha: "2026-10-01", brazo: 32, muslo: 55 }, "brazo_contraido_der"));
    assert.equal(v, 32);
  });

  test("HOY avisa la semana de antes", async () => {
    await app.pagina.evaluate(() => { state.proximasMedidas = "2026-12-08"; });
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.waitForSelector("#screen-hoy.active");
    const hoy = await app.pagina.textContent("#screen-hoy");
    assert.match(hoy, /Toca medirte el 08\/12\/2026/);
    assert.match(hoy, /sin entrenar ese día/);

    // Y lleva directo al formulario.
    await app.pagina.click("#btnIrMedidas");
    await app.pagina.waitForSelector("#screen-progreso.active");
  });

  test("si falta mucho, no molesta", async () => {
    await app.pagina.evaluate(() => { state.proximasMedidas = "2027-04-26"; });
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.waitForSelector("#screen-hoy.active");
    assert.doesNotMatch(await app.pagina.textContent("#screen-hoy"), /Toca medirte/);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
