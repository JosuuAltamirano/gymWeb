/* Series por músculo a la semana: la cuenta que dice si alguna parte se está
   quedando atrás, que es justo lo que pasó con gemelos y antebrazos. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp } = require("./ayuda");

// Cuatro semanas completas antes del lunes 30/11: del 2/11 al 29/11.
const SESIONES = [
  ["2026-11-03", "A"], ["2026-11-06", "B"], ["2026-11-10", "A"], ["2026-11-13", "B"],
  ["2026-11-17", "A"], ["2026-11-20", "B"], ["2026-11-24", "A"], ["2026-11-27", "B"]
];

describe("Series por músculo", () => {
  let app, porMusculo;

  before(async () => {
    app = await abrirApp("2026-12-03T09:00:00");   // jueves de la semana del 30/11
    await app.pagina.evaluate((sesiones) => {
      sesiones.forEach(([fecha, letra]) => {
        const ejercicios = letra === "A"
          ? ["gemelo_prensa", "prensa", "extension_cuadriceps", "femoral_tumbado",
             "dominadas", "press_banca", "laterales_polea", "curl_invertido",
             "curl_inclinado", "triceps_polea"]
          : ["gemelo_prensa", "extension_cuadriceps", "femoral_sentado", "remo_barra",
             "press_inclinado", "pullover_polea", "laterales_polea", "curl_martillo",
             "curl_muneca", "face_pull", "triceps_cabeza"];
        Datos.registrarSesion(
          { fecha, nombre: "SESIÓN " + letra, diaKey: letra, modo: "ab",
            ejercicios: ejercicios.length, series: ejercicios.length * 3,
            rapida: false, volumen: 3000, minutos: 75 },
          ejercicios.map((id) => ({
            ejercicioId: id,
            series: [{ peso: 20, repes: 10 }, { peso: 20, repes: 10 }, { peso: 20, repes: 10 }]
          })));
      });
    }, SESIONES);
    await app.pagina.waitForTimeout(600);
    porMusculo = await app.pagina.evaluate(() => Datos.seriesPorMusculo(4, todayStr()));
  });

  after(async () => { await app.cerrar(); });

  const media = (m) => porMusculo.find((x) => x.musculo === m).media;

  test("cuenta las series de cada músculo por semana", () => {
    // 2 sesiones por semana: el gemelo cae en las dos, 3 series cada vez.
    assert.equal(media("gemelo"), 6);
    assert.equal(media("pecho"), 6, "press banca en la A, inclinado en la B");
    assert.equal(media("hombro_posterior"), 3, "face pull, solo en la B");
  });

  test("curl martillo cuenta en bíceps y en antebrazo", () => {
    assert.equal(media("biceps"), 6, "curl inclinado (A) y martillo (B)");
    assert.equal(media("antebrazo"), 9, "invertido (A), martillo y muñeca (B)");
  });

  test("la semana en curso no cuenta, que siempre va a medias", async () => {
    await app.pagina.evaluate(() => {
      Datos.registrarSesion(
        { fecha: "2026-12-01", nombre: "SESIÓN A", diaKey: "A", modo: "ab", ejercicios: 1,
          series: 3, rapida: false, volumen: 100, minutos: 70 },
        [{ ejercicioId: "gemelo_prensa", series: [{ peso: 30, repes: 12 }] }]);
    });
    await app.pagina.waitForTimeout(400);
    const ahora = await app.pagina.evaluate(() => Datos.seriesPorMusculo(4, todayStr()));
    assert.equal(ahora.find((x) => x.musculo === "gemelo").media, 6, "sigue igual");
  });

  test("en PROGRESO sale la barra con el objetivo al lado", async () => {
    await app.pagina.click('[data-screen="progreso"]');
    await app.pagina.waitForSelector("#screen-progreso.active");
    const texto = await app.pagina.textContent("#screen-progreso");
    assert.match(texto, /Series por músculo/);
    assert.match(texto, /Gemelo/);
    assert.match(texto, /6 \/ 12/, "lo que haces y lo que toca");
    const barras = await app.pagina.$$eval(".musculo", (n) => n.length);
    assert.equal(barras, 10, "una por músculo");
  });

  test("lo que va por debajo del 70 % se marca en ámbar", async () => {
    const flojos = await app.pagina.$$eval(".musculo .relleno.flojo", (n) => n.length);
    assert.ok(flojos > 0, "con 6 de 12 series, el gemelo va corto");
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
