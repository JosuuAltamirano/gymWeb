/* Simulación del uso real: la mañana con prisa, la noche de antes, el
   rescate del "no tengo ganas" y volver a la web a mitad de sesión. */

const { test, describe } = require("node:test");
const assert = require("node:assert");
const { abrirApp, completarEjercicio, sinAdaptacion } = require("./ayuda");

describe("Día a día", () => {
  test("6:05 con prisa: modo rápido y fuera", async () => {
    const app = await abrirApp("2026-12-07T06:05:00");
    try {
      const hoy = await app.pagina.textContent("#screen-hoy");
      assert.match(hoy, /SESIÓN A/);
      assert.match(hoy, /Gym hoy 06:00 - 23:00/);
      assert.match(hoy, /≈ 60 min/, "en adaptación la sesión es más corta");

      await app.pagina.click("#btnEmpezar");
      await app.pagina.waitForSelector(".exset");
      await app.pagina.click("#btnRapido");
      await app.pagina.waitForTimeout(250);
      assert.equal((await app.pagina.$$(".exname")).length, 5, "los 4 primeros bloques");

      for (let i = 0; i < 5; i++) await completarEjercicio(app.pagina, i, 30, 10);
      await app.pagina.click("#btnTerminar");
      await app.pagina.waitForTimeout(500);

      const sesion = await app.pagina.evaluate(() => Datos.sesiones[0]);
      assert.equal(sesion.rapida, true);
      assert.equal(sesion.diaKey, "A");
      assert.ok(sesion.volumen > 0, "guarda el volumen movido");
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("22:00: el checklist sale todas las noches, y se puede callar", async () => {
    const app = await abrirApp("2026-12-07T22:00:00");
    try {
      const hoy = await app.pagina.textContent("#screen-hoy");
      assert.match(hoy, /Si mañana vas/);
      assert.match(hoy, /Déjalo listo ahora/);

      await app.pagina.click('#screen-hoy [data-item="ropa"]');
      await app.pagina.waitForTimeout(200);
      assert.match(await app.pagina.textContent('#screen-hoy [data-item="ropa"]'), /✓/);

      await app.pagina.click("#btnMananaNo");
      await app.pagina.waitForTimeout(200);
      assert.doesNotMatch(await app.pagina.textContent("#screen-hoy"), /Déjalo listo ahora/);

      // Y mañana vuelve a estar.
      await app.viajarA("2026-12-08T22:00:00");
      assert.match(await app.pagina.textContent("#screen-hoy"), /Déjalo listo ahora/);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("cualquier día se puede entrenar: no hay días de descanso fijos", async () => {
    const app = await abrirApp("2026-12-09T07:00:00");   // miércoles
    try {
      assert.ok(await app.pagina.$("#btnEmpezar"));
      assert.match(await app.pagina.textContent("#screen-hoy"), /Hacer la B/);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("el botón de rescate ofrece media sesión en vez de ninguna", async () => {
    const app = await abrirApp("2026-12-07T06:10:00");
    try {
      await app.pagina.click("#btnRescate");
      await app.pagina.waitForSelector("#mIr");
      assert.match(await app.pagina.textContent(".sheet"), /haz la mitad y vete/);
      await app.pagina.click("#mIr");
      await app.pagina.waitForSelector(".exset");
      const rapida = await app.pagina.evaluate(() => Datos.ajustes.sesionActual.modoRapido);
      assert.equal(rapida, true);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("abrir la web por primera vez no la recarga sola", async () => {
    // El service worker reclama la página al instalarse. Si se recarga ahí,
    // la web se reinicia sola en la primera visita, y a mitad de una serie
    // eso significa perder lo que estabas apuntando.
    const app = await abrirApp("2026-12-07T06:10:00");
    try {
      await app.pagina.evaluate(() => { window.__marca = "viva"; });
      await app.pagina.waitForTimeout(2500);   // margen para que el sw se active
      const sigue = await app.pagina.evaluate(() => window.__marca);
      assert.equal(sigue, "viva", "la página se ha recargado sola");
    } finally { await app.cerrar(); }
  });

  test("una sesión a medias sobrevive a cerrar y volver a abrir", async () => {
    const app = await abrirApp("2026-12-07T06:10:00");
    try {
      await sinAdaptacion(app.pagina);
      await app.pagina.click("#btnEmpezar");
      await app.pagina.waitForSelector(".exset");
      await completarEjercicio(app.pagina, 1, 95, 10);
      await app.pagina.waitForTimeout(300);
      await app.recargar();
      await app.pagina.waitForSelector("#screen-sesion.active");
      assert.equal(await app.pagina.inputValue('input[data-peso][data-ex="1"][data-set="0"]'), "95");
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });
});
