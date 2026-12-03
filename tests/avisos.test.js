/* El calendario es la única vía real de que el móvil te avise con la web
   cerrada. Ya no lleva los entrenos: sin días fijos, un aviso que salta un
   día que no vas solo enseña a ignorarlo. */

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert");
const { abrirApp } = require("./ayuda");

describe("Avisos", () => {
  let app, ics;

  before(async () => {
    app = await abrirApp("2026-12-03T09:00:00");
    ics = await app.pagina.evaluate(() => Avisos.generarCalendario());
  });
  after(async () => { await app.cerrar(); });

  test("genera un calendario válido", () => {
    assert.ok(ics.startsWith("BEGIN:VCALENDAR"));
    assert.ok(ics.trimEnd().endsWith("END:VCALENDAR"));
    const abre = (ics.match(/BEGIN:VEVENT/g) || []).length;
    const cierra = (ics.match(/END:VEVENT/g) || []).length;
    assert.equal(abre, cierra, "todos los eventos cerrados");
  });

  test("ya no mete entrenos en días fijos", () => {
    ["PIERNA A", "EMPUJE", "TIRÓN", "SESIÓN A", "SESIÓN B", "Preparar gym"].forEach((nombre) => {
      assert.ok(!ics.includes("SUMMARY:" + nombre), "sobra " + nombre);
    });
  });

  test("el pesaje es el lunes por la mañana", () => {
    assert.match(ics, /SUMMARY:Pesarte/);
    const bloque = ics.split("SUMMARY:Pesarte")[0];
    assert.match(bloque.slice(-400), /RRULE:FREQ=WEEKLY;BYDAY=MO/);
    assert.match(bloque.slice(-400), /T083000/);
  });

  test("la foto sigue siendo mensual", () => {
    assert.match(ics, /SUMMARY:Foto de progreso/);
    assert.match(ics, /RRULE:FREQ=MONTHLY;BYMONTHDAY=1/);
  });

  test("y hay un aviso único para las medidas de febrero", () => {
    assert.match(ics, /SUMMARY:Medidas y fotos/);
    const bloque = ics.split("SUMMARY:Medidas y fotos")[0];
    assert.match(bloque.slice(-300), /DTSTART:20270215T100000/);
    assert.ok(!bloque.slice(-300).includes("RRULE"), "no se repite");
  });

  test("cada evento lleva su alarma", () => {
    const eventos = (ics.match(/BEGIN:VEVENT/g) || []).length;
    const alarmas = (ics.match(/BEGIN:VALARM/g) || []).length;
    assert.equal(alarmas, eventos);
  });

  test("no deja errores en consola", () => {
    assert.deepEqual(app.errores, []);
  });
});
