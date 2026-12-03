/* Sesiones que se quedan abiertas. En octubre y noviembre pasó en 8 de 13:
   horas o días abiertas, una de 10.661 minutos, y dos se perdieron. */

const { test, describe } = require("node:test");
const assert = require("node:assert");
const { abrirApp, completarEjercicio, sinAdaptacion } = require("./ayuda");

const INICIO = "2026-12-03T07:00:00";

async function empezarYApuntar(app, minutosDespues) {
  await sinAdaptacion(app.pagina);
  await app.pagina.click("#btnEmpezar");
  await app.pagina.waitForSelector(".exset");
  // El reloj avanza: las series se marcan 40 minutos después de empezar.
  const t = new Date(INICIO);
  t.setMinutes(t.getMinutes() + minutosDespues);
  await app.pagina.clock.setFixedTime(t);
  await completarEjercicio(app.pagina, 0, 30, 12);
  await app.pagina.waitForTimeout(300);
}

describe("Cierre automático de sesiones", () => {
  test("una sesión con series y 4 horas sin tocar se guarda sola", async () => {
    const app = await abrirApp(INICIO);
    try {
      await empezarYApuntar(app, 40);
      await app.viajarA("2026-12-03T11:40:00");   // 4 h después de la última serie

      const sesiones = await app.pagina.evaluate(() => Datos.sesiones);
      assert.equal(sesiones.length, 1, "se guarda, no se pierde");
      assert.equal(sesiones[0].minutos, 45, "hasta la última serie, más 5 minutos");
      assert.equal(await app.pagina.evaluate(() => Datos.ajustes.sesionActual), null);
      assert.match(await app.pagina.textContent("#toastRoot"), /Cerré tu sesión/);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("sin ninguna serie marcada, se descarta", async () => {
    const app = await abrirApp(INICIO);
    try {
      await app.pagina.click("#btnEmpezar");
      await app.pagina.waitForSelector(".exset");
      await app.viajarA("2026-12-03T12:00:00");
      assert.equal(await app.pagina.evaluate(() => Datos.sesiones.length), 0);
      assert.equal(await app.pagina.evaluate(() => Datos.ajustes.sesionActual), null);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("una hora parado no es abandonarla: se reanuda", async () => {
    const app = await abrirApp(INICIO);
    try {
      await empezarYApuntar(app, 40);
      await app.viajarA("2026-12-03T08:40:00");   // 1 h después
      assert.equal(await app.pagina.evaluate(() => Datos.sesiones.length), 0);
      await app.pagina.waitForSelector("#screen-sesion.active");
      assert.equal(await app.pagina.inputValue('input[data-peso][data-ex="0"][data-set="0"]'), "30");
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("terminando a mano, la duración tampoco cuenta el rato muerto", async () => {
    const app = await abrirApp(INICIO);
    try {
      await empezarYApuntar(app, 50);
      // Te acuerdas de pulsar "terminar" dos horas más tarde.
      await app.pagina.clock.setFixedTime(new Date("2026-12-03T09:50:00"));
      await app.pagina.click("#btnTerminar");
      await app.pagina.waitForTimeout(500);
      const ses = await app.pagina.evaluate(() => Datos.sesiones[0]);
      assert.equal(ses.minutos, 55, "50 de entreno + 5, no 170");
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });

  test("la duración media de PROGRESO ignora las sesiones de más de 4 horas", async () => {
    const app = await abrirApp(INICIO);
    try {
      await app.pagina.evaluate(() => {
        [[70, "2026-11-20"], [80, "2026-11-23"], [10661, "2026-11-25"]].forEach(([min, fecha]) => {
          Datos.registrarSesion(
            { fecha, nombre: "SESIÓN A", diaKey: "A", modo: "ab", ejercicios: 1,
              series: 1, rapida: false, volumen: 100, minutos: min },
            [{ ejercicioId: "prensa", series: [{ peso: 92.5, repes: 10 }] }]);
        });
      });
      await app.pagina.waitForTimeout(400);
      await app.pagina.click('[data-screen="progreso"]');
      await app.pagina.waitForSelector("#screen-progreso.active");
      assert.match(await app.pagina.textContent("#screen-progreso"), /Duración media: 75 min/);
      assert.deepEqual(app.errores, []);
    } finally { await app.cerrar(); }
  });
});
