/* La pantalla que se usa dentro del gym: pesos de inicio, sugerencias,
   registro de un toque, progresión y las salidas de emergencia. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp, completarEjercicio, sinAdaptacion } = require("./ayuda");

describe("Sesión de entrenamiento", () => {
  let app;
  before(async () => {
    app = await abrirApp("2026-12-03T06:05:00");
    await sinAdaptacion(app.pagina);
  });
  after(async () => { await app.cerrar(); });

  test("la primera vez propone el peso con el que empezar", async () => {
    await app.pagina.click("#btnEmpezar");
    await app.pagina.waitForSelector(".exset");
    const ph = await app.pagina.getAttribute('input[data-peso][data-ex="0"][data-set="0"]', "placeholder");
    assert.equal(ph, "30", "gemelo en prensa empieza en 30 kg");
    const prensa = await app.pagina.getAttribute('input[data-peso][data-ex="1"][data-set="0"]', "placeholder");
    assert.equal(prensa, "92,5");
  });

  test("al completar el tope del rango propone subir el peso exacto", async () => {
    await completarEjercicio(app.pagina, 1, 92.5, 12);   // prensa, 3x12 = tope de 10-12
    await app.pagina.click("#btnTerminar");
    await app.pagina.waitForTimeout(500);
    const sugerencia = await app.pagina.evaluate(() => Datos.ajustes.subirPeso.prensa);
    assert.deepEqual(sugerencia, { desde: 92.5, hasta: 97.5 }, "la prensa sube de 5 en 5");
  });

  test("la sesión siguiente llega pre-rellenada con esa sugerencia", async () => {
    await app.pagina.evaluate(() => iniciarSesion("A", false));
    await app.pagina.waitForSelector(".exset");
    const peso = await app.pagina.getAttribute('input[data-peso][data-ex="1"][data-set="0"]', "placeholder");
    const repes = await app.pagina.getAttribute('input[data-repes][data-ex="1"][data-set="0"]', "placeholder");
    assert.equal(peso, "97,5", "con coma, que es como se escribe aquí");
    assert.equal(repes, "10", "tras subir peso se vuelve al tope bajo del rango");
  });

  test("un solo toque registra la serie sugerida y arranca el descanso", async () => {
    await app.pagina.click('.chk[data-ex="1"][data-set="0"]');
    await app.pagina.waitForTimeout(250);
    assert.equal(await app.pagina.inputValue('input[data-peso][data-ex="1"][data-set="0"]'), "97,5");
    assert.equal(await app.pagina.inputValue('input[data-repes][data-ex="1"][data-set="0"]'), "10");
    assert.match(await app.pagina.textContent("#resttimer"), /Descanso: 2:30/);
    await app.pagina.click("#skipRest");
  });

  test("explica de dónde sale el peso propuesto", async () => {
    await app.pagina.click('[data-porque="1"]');
    await app.pagina.waitForSelector(".sheet");
    const texto = await app.pagina.textContent(".sheet");
    assert.match(texto, /Doble progresión/);
    assert.match(texto, /no una orden/);
    await app.pagina.click("#mCerrar");
  });

  test("avisa de parar en el tope en los ejercicios pesados", async () => {
    assert.match(await app.pagina.textContent("#screen-sesion"),
      /Primera serie: para en el tope del rango/);
  });

  test("se pueden añadir y quitar series sobre la marcha", async () => {
    const antes = (await app.pagina.$$('.chk[data-ex="0"]')).length;
    await app.pagina.click('[data-addset="0"]');
    await app.pagina.waitForTimeout(200);
    assert.equal((await app.pagina.$$('.chk[data-ex="0"]')).length, antes + 1);
    await app.pagina.click('[data-delset="0"]');
    await app.pagina.waitForTimeout(200);
    assert.equal((await app.pagina.$$('.chk[data-ex="0"]')).length, antes);
  });

  test("marca los puntos débiles, que en modo rápido quedan fuera", async () => {
    assert.match(await app.pagina.textContent("#screen-sesion"), /Punto débil/);
    await app.pagina.click("#btnRapido");
    await app.pagina.waitForTimeout(250);
    assert.match(await app.pagina.textContent("#screen-sesion"), /Deja fuera/);
    await app.pagina.click("#btnRapido");
    await app.pagina.waitForTimeout(250);
  });

  test("la técnica incluye qué tienes que notar", async () => {
    await app.pagina.click('.btn-tecnica[data-ex="prensa"]');
    await app.pagina.waitForSelector(".sheet");
    assert.match(await app.pagina.textContent(".sheet"), /Qué notar/);
    await app.pagina.click("#mCerrar");
  });

  test("descartar una sesión no guarda nada", async () => {
    const antes = await app.pagina.evaluate(() => Datos.sesiones.length);
    await app.pagina.fill('input[data-peso][data-ex="0"][data-set="0"]', "99");
    await app.pagina.click("#btnDescartar");
    await app.pagina.waitForSelector("#mDescartar");
    await app.pagina.click("#mDescartar");
    await app.pagina.waitForTimeout(300);
    assert.equal(await app.pagina.evaluate(() => Datos.sesiones.length), antes);
    assert.equal(await app.pagina.evaluate(() => Datos.ajustes.sesionActual), null);
  });

  test("avisa antes de pisar una sesión abierta con series apuntadas", async () => {
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.click("#btnEmpezar");
    await app.pagina.waitForSelector(".exset");
    await app.pagina.click('.chk[data-ex="0"][data-set="0"]');
    await app.pagina.click('[data-screen="hoy"]');
    await app.pagina.click("#btnOtraSesion");
    await app.pagina.waitForTimeout(200);
    await app.pagina.click('[data-sesion="A"]');
    await app.pagina.waitForSelector("#mSeguir");
    await app.pagina.click("#mSeguir");
    await app.pagina.waitForTimeout(200);
    assert.match(await app.pagina.textContent("#screen-sesion"), /SESIÓN/);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
