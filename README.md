# Mi Gym

Web personal de una sola pantalla para llevar la rutina de gym, las sesiones,
el progreso y la comida. Pensada para abrirse en el móvil, dentro del gym,
con una sola mano.

## La rutina

Dos sesiones de cuerpo completo, **A y B**, que se alternan sin días fijos: toca la que no hiciste la última vez y se entrena el día que se puede. Tres a la semana es el plan; con dos, cada músculo sigue cayendo dos veces.

No hay días de descanso que bloqueen nada ni modo de obra: si una semana solo salen dos sesiones, salen dos. Las dos primeras semanas van con **una serie menos** en cada ejercicio, para no abandonar el plan nuevo en quince días.

## Qué es

Sin backend, sin cuentas, sin build y sin dependencias externas. Todo funciona abriendo la página; los datos viven en el móvil.

```
index.html                estructura y navegación
css/estilos.css           sistema visual
js/datos.js               rutinas, técnica, alimentos, guía — los datos fijos
js/db.js                  base de datos local y capa de acceso
js/avisos.js              calendario (.ics) y aviso de descanso
js/app.js                 pantallas y lógica
sw.js                     funcionamiento sin internet y actualizaciones
manifest.json, icon*.png  instalación en el móvil
tools/iconos.js           genera los iconos PNG
tests/                    pruebas de extremo a extremo
.github/workflows/        CI y publicación automática
```

### Desarrollo

```bash
npm ci                       # solo eslint y playwright
npx playwright install chromium
npm run serve                # http://localhost:8080
npm test                     # 183 pruebas sobre un navegador real
npm run lint
```

Las pruebas abren la web en Chromium con el reloj congelado en una fecha concreta, así se puede comprobar cómo se comporta un lunes a las 6:05, un domingo por la noche o durante una semana de obra. Cada archivo levanta su propio servidor en un puerto libre y su propio navegador.

Cada `push` pasa lint y pruebas en CI; cada `push` a `main` publica en GitHub Pages.

### Versiones

`VERSION` en `js/datos.js` es la única fuente: el service worker se registra con ella (`sw.js?v=…`), cada versión usa su propia caché y las anteriores se borran. Una versión nueva **no** se instala sola a mitad de sesión: la web avisa y se actualiza cuando lo aceptas, y nunca mientras estás entrenando.

## La base de datos

IndexedDB normalizada, con índices y migraciones versionadas. El esquema:

| Tabla | Clave | Índices | Qué guarda |
|---|---|---|---|
| `sesiones` | id | fecha, diaKey | cada entreno: nombre, modo, volumen, duración |
| `series` | id | ejercicio, sesion, (ejercicio, fecha) | una fila por serie: peso y repeticiones |
| `pesajes` | fecha | — | peso corporal |
| `medidas` | fecha | — | brazo, pecho, muslo, gemelo, antebrazo |
| `comidas` | id | fecha | cada cosa que anotas, con proteína y kcal |
| `alimentos` | id | — | tus alimentos propios y tus correcciones al catálogo |
| `ajustes` | clave | — | modo de semana, sesión en curso, checklist... |

Las series son filas independientes, así que consultar el histórico de un ejercicio, su récord o el volumen de una semana es una consulta, no recorrer un bloque entero. Al arrancar se carga todo en memoria (un año de entrenos son unos miles de filas) y por eso la interfaz responde al instante.

Tres garantías, con una prueba cada una (`tests/integridad.test.js`, que mete un año entero: 208 sesiones y 4160 series):

- **Una sesión entra entera o no entra.** Guardar un entreno es una sola transacción, así que cerrar la web a media escritura no deja una sesión con la mitad de sus series. Borrarla también: se lleva las suyas de una vez, sin dejar huérfanas.
- **Los ids no se repiten nunca.** Son estrictamente crecientes y al arrancar se siembran con el mayor que ya exista, así que aunque el móvil atrase la hora (cambio de zona, NTP) una fila nueva no puede machacar una guardada.
- **Si una escritura falla, te enteras.** No se guarda en silencio: la sesión sigue en memoria y en la copia de rescate, y la web te dice que exportes antes de cerrar.

Con un año de datos dentro, las consultas siguen siendo instantáneas (histórico 1 ms, récord y volumen por debajo de 5 ms) y la copia de rescate ocupa unos 600 KB de los ~5 MB que da `localStorage`.

Si existen datos del formato antiguo, se migran solos la primera vez: se reconstruyen sesiones y series a partir del historial por ejercicio. El bloque antiguo no se borra nunca.

## Cómo usarla

### En el iPhone (lo normal)
1. Abre la URL de GitHub Pages en **Safari** (en Chrome no sale la opción).
2. Botón de compartir → **Añadir a pantalla de inicio**.
3. Se abre como una app: pantalla completa, sin barra del navegador y sin necesidad de cobertura.

Los iconos son PNG de verdad (`icon-180.png` para iOS, que ignora los SVG), así que en la pantalla de inicio sale el icono y no una captura de la página. Se generan con `node tools/iconos.js` a partir de la misma geometría que `icon.svg`: si cambia el color de la web, se vuelven a generar y listo.

### Publicarla
Ya está publicada en **https://josuualtamirano.github.io/gymWeb/**. Cada `push` a `main` copia la web a la rama `gh-pages` (`.github/workflows/pages.yml`) y GitHub la sirve desde ahí; en `gh-pages` solo va lo que el navegador necesita, sin pruebas ni herramientas.

No se usa el camino de `configure-pages`/`deploy-pages` porque crear el sitio de Pages pide permisos de administración que el token de Actions no tiene.

### Sin publicarla
Abre `index.html` directamente en el navegador. Funciona igual, pero sin "Añadir a pantalla de inicio" tan pulido y sin caché sin conexión.

## Pantallas

1. **HOY** — qué sesión toca (A o B) con su duración estimada, **cómo va la semana** (x de 3, los siete días con la letra de lo que hiciste y la media de las últimas 4 semanas), horario del gym, botón para empezar, opción de hacer la otra, peso actual con pesaje semanal en línea, las cuatro comidas del día de un vistazo, aviso de descarga, aviso de que toca medirse y, por la noche, el checklist de mañana (con un "mañana no voy" que lo calla hasta el día siguiente).

   Antes del 22 de septiembre muestra la cuenta atrás y el calendario de arranque, pero **funcionando**: puedes marcar cada hito, registrar el peso inicial y marcar la foto del día 1.
2. **SESIÓN** — calentamiento con los pesos de aproximación ya calculados, cada serie pre-sugerida según la doble progresión (un toque al check y queda registrada), **superseries en un solo bloque** (una serie de cada, el descanso al terminar la pareja), pesos de inicio la primera vez, últimas cargas a la vista, recordatorio de parar en el tope en los pesados, temporizador de descanso automático (aguanta si recargas la página), técnica con **qué tienes que notar**, añadir/quitar series, **cambiar o saltar un ejercicio** (con confirmación y deshacer), nota de la sesión, modo rápido (los 4 primeros bloques) y descartar sesión. La pantalla no se apaga mientras entrenas, y si el móvil cierra la pestaña al volver entras directamente en la sesión.
3. **PROGRESO** — resumen (sesiones, media semanal, carga movida, ritmo real de peso), **series por músculo a la semana frente a lo que toca**, gráfica de peso corporal con objetivo y aviso de "come más" si en 2 semanas no subes, volumen por semana, récords personales, carga por ejercicio, historial **abrible y corregible**, **medidas completas** (13 puntos, los brazos y los muslos por los dos lados) con % de grasa, masa magra, hombros ÷ cintura y los dos objetivos al lado, foto mensual, recordatorios al calendario y copia de seguridad.
4. **COMIDA** — las **cuatro comidas del día**, una por toque: batido, comida, merienda y cena, con lo que lleva cada una y lo que suma. Debajo, los últimos 7 días, y plegado el catálogo del Mercadona para el día que te sales del plan. También se puede marcar lo de **ayer**, porque la cena se apunta al día siguiente más veces de las que uno admite.
5. **GUÍA** — técnica, progresión, suplementos, sueño, alcohol, qué hacer cuando algo falla, qué esperar mes a mes, lo que no hago.
6. **CHECK** — checklist de la noche de antes.

## Sesiones que se quedan abiertas

En 8 de 13 sesiones de octubre y noviembre se olvidó pulsar "terminar": una se quedó abierta 10.661 minutos y dos se perdieron. Ahora cada serie marcada guarda su hora, y al volver a la web una sesión parada **más de 3 horas** se cierra sola con lo que hubiera hecho (o se descarta si no había nada). La duración que se guarda es hasta la última serie más 5 minutos, no hasta que te acuerdas de pulsar el botón, y en el resumen no cuentan las de más de 4 horas.

## Datos

Todo el contenido (rutinas, técnica, comida, suplementos, sueño...) viene directamente de tus notas (`rutina-gym.md`, `guia-completa-gym.md`, `spec-web.md`) y vive en `js/datos.js`, separado de la lógica. Si cambias de rutina, se edita ahí: son objetos con nombre (`RUTINA_AB`, `ALIMENTOS`, `TECNICA`, `MEDIDAS_CAMPOS`...) y nada más hay que tocar.

Los **ids de los ejercicios no se cambian nunca**, aunque cambie el nombre: son la memoria. `dominadas` es donde está apuntado el jalón y `remo_barra` el remo en máquina, así que el historial y la "última vez" siguen funcionando. Los ejercicios que salen de la rutina se quedan en `EJERCICIOS_FUERA`, para el historial y para poder volver a elegirlos al cambiar uno.

## Cómo se guardan los datos

Todo se guarda solo, en el móvil, cada vez que tocas algo. No hay cuentas ni servidor. Tres capas para que el progreso no se pierda:

1. **IndexedDB** — el registro principal, escrito en cada cambio.
2. **Copia de rescate en `localStorage`** — se reescribe en paralelo. Si la base se vacía, al abrir la web se reconstruye desde aquí.
3. **Exportar/importar `.json`** desde PROGRESO — la red de seguridad si cambias de móvil o borras los datos del navegador. La web te recuerda hacerlo si hace más de un mes.

Además pide al navegador almacenamiento persistente (`navigator.storage.persist()`), que evita que el sistema borre los datos para hacer sitio.

## Objetivos

Los 135 g de proteína, las 3000 kcal y los 72 kg de peso objetivo se editan desde PROGRESO, sin tocar código: a 72 kg no tocan los mismos gramos que a 66. Debajo se ve a cuántos **gramos por kilo** equivale tu objetivo con tu peso actual (para ganar músculo se suele apuntar a 1,6-2,2), así el número se puede juzgar en vez de arrastrarlo. El perfil de `js/datos.js` es solo el punto de partida.

## La comida

Lo que se usa es la lista de las cuatro comidas del día: un toque por comida y se acabó. Las cuentas (48 g y 870 kcal el batido, 138 g y 3000 kcal el día entero) son del plan y aproximadas a propósito — no hay que pesar nada, y lo que manda es la báscula. Cada comida marcada se guarda como una fila normal, así que el contador, los últimos 7 días y la copia de seguridad funcionan igual que antes.

Debajo, plegado, sigue el catálogo de siempre para el día que te sales del plan:

El catálogo son productos que se compran en el Mercadona, con raciones de verdad (una lata escurrida, un vaso de 250 ml, 150 g de pechuga) en vez de "100 g" de algo abstracto. Los valores son orientativos por ración: las recetas cambian y cada formato trae lo suyo, así que **cualquier valor se corrige con el de tu etiqueta** tocando el lápiz, y esa corrección se guarda como tuya para siempre. Lo que compras y no está, se añade como alimento fijo.

Lo que más repites sale arriba del todo, calculado de tu propio historial: después de una semana son casi todo lo que necesitas.

## Números con coma

En el teclado del móvil en español la tecla decimal es una coma, y un `input type="number"` la tira sin avisar: escribir `62,5` guardaba **625**. Un peso corporal o una mancuerna multiplicados por diez envenenan el récord, el volumen y las gráficas para siempre, que es justo lo que esta web intenta evitar.

Así que los campos con decimales (pesos, pesajes, medidas, proteína) son de texto con teclado numérico, y todo número se lee aceptando coma o punto. Los enteros —kilocalorías, repeticiones— se leen quitando separadores: aquí `2.900` son dos mil novecientas calorías, no dos coma nueve. Y al revés: los números se enseñan con coma, como se escriben.

## Corregir errores

Apuntar 400 kg en vez de 40 pasa, y sin poder arreglarlo ese error envenena el récord, el volumen y las gráficas para siempre. Desde PROGRESO se abre cualquier sesión pasada para ver lo que hiciste, corregir pesos y repeticiones, borrar una serie suelta o la sesión entera (que se lleva sus series, sin dejar huérfanas) y dejar una nota. Los pesajes también se pueden borrar.

## Semana de descarga

A las 8 semanas desde la última (o desde que empezó la rotación) la web avisa, y puede **aplicarla**: durante 7 días las sesiones vienen con la mitad de las series y el peso al 65%, y no se sube carga aunque llegues al tope del rango — una semana suave no es motivo para progresar.

## Avisos

Una web sin servidor no puede notificarte nada con el móvil guardado, así que no se simula:

- **Calendario (.ics)** — desde PROGRESO se descargan el pesaje del lunes por la mañana, la foto mensual y el aviso de las medidas de febrero, cada uno con su alarma. Los entrenos ya no van al calendario: sin días fijos, un aviso que salta un día que no vas solo enseña a ignorarlo.
- **Fin del descanso** — si sales de la web mientras descansas entre series, puede avisarte al terminar la cuenta atrás (permiso opcional).

## Diseño

Casi negro, hueso y un solo color de señal (volt). Sin librerías ni fuentes externas: tipografía del sistema trabajada con escala, peso y tracking, números tabulares para las cargas, iconos SVG dibujados a mano e interfaz pensada para leerse a las 6:00 con poca luz y una sola mano.
