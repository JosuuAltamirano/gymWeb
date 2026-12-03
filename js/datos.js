/* Datos fijos: rutina, técnica, comida y guía. Aquí es donde se edita si
   cambia el plan; la lógica no se toca. */

const VERSION = "1.6.0";

/* ============================= DATOS ============================= */

const PERFIL = {
  nombre:"J", edad:19, altura_cm:180, peso_inicial_kg:66,
  objetivo:"ganar musculo", puntos_debiles:["gemelos","piernas","antebrazos"],
  puntos_fuertes:["pectoral"], gym:"Synergym Gandía Sur",
  fecha_inicio:"2026-09-22", calorias_objetivo:3000, proteina_objetivo_g:135,
  peso_objetivo_12_meses_kg:72, ritmo_objetivo_kg_semana:0.25
};

const HORARIOS_GYM = {
  "L-V":"06:00 - 23:00", "Sábado":"09:00 - 18:00", "Domingo y festivos":"09:00 - 14:00"
};

const NOTAS_DIA = {
  lunes:"Benidorm 09:00. Quedo con un amigo a las 07:50 junto al gym.",
  martes:"Predicación 09:30 zona Corea.",
  miercoles:"Descanso. Predicación en Bellreguard o negocio.",
  jueves:"Predicación 09:30 zona Corea + estudio personal.",
  viernes:"Descanso. Noche libre para salir.",
  sabado:"Predicación 10:00. Descanso en semana normal; en semana de obra, gym 16:00.",
  domingo:"Reunión 12:30 (salir de casa 11:30)."
};

/* Dos sesiones de cuerpo completo que se alternan. No hay días fijos: toca
   la que no hiciste la última vez, y se entrena el día que se puede.

   superserie: los ejercicios seguidos con la misma etiqueta se hacen
     alternando, en un solo bloque.
   peso_inicial: solo para la primera vez; si ya hay historial manda la
     doble progresión.
   alternativas: lo primero que ofrece CAMBIAR.
   alterna_con: ese hueco va cambiando entre los dos cada vez que toca. */
const RUTINA_AB = {
  A: { nombre:"SESIÓN A", duracion_min:79, duracion_adaptacion_min:60, ejercicios:[
    {id:"gemelo_prensa", nombre:"Gemelo en prensa", series:4, repes:"10-15", descanso_seg:60, tipo:"punto_debil", peso_inicial:30,
      nota:"2 s abajo estirando. Topes de seguridad puestos.", alternativas:["gemelo_pie"]},
    {id:"prensa", nombre:"Prensa", series:3, repes:"10-12", descanso_seg:150, tipo:"pesado", peso_inicial:92.5,
      nota:"Pies a media altura, baja hondo sin despegar el culo.", alternativas:["hack"]},
    {id:"extension_cuadriceps", nombre:"Extensión de cuádriceps", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil", peso_inicial:20,
      superserie:"A1", nota:"Baja despacio y del todo."},
    {id:"femoral_tumbado", nombre:"Curl femoral tumbado", series:3, repes:"10-12", descanso_seg:75, tipo:"punto_debil", peso_inicial:30,
      superserie:"A1", alternativas:["femoral_sentado"]},
    {id:"dominadas", nombre:"Jalón al pecho, agarre neutro", series:3, repes:"8-10", descanso_seg:150, tipo:"pesado", peso_inicial:37.5,
      nota:"Triángulo o asas paralelas. Sin straps.", alternativas:["remo_polea"]},
    {id:"press_banca", nombre:"Press banca", series:3, repes:"6-8", descanso_seg:180, tipo:"pesado", peso_inicial:50,
      nota:"La primera serie, para en 8."},
    {id:"laterales_polea", nombre:"Laterales en polea", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil",
      superserie:"A2", nota:"A un brazo. Lo más ligero de la polea.", alternativas:["elevaciones_laterales"]},
    {id:"curl_invertido", nombre:"Curl invertido", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil", peso_inicial:10,
      superserie:"A2", nota:"Palmas hacia abajo. Barra Z o barra en la polea baja."},
    {id:"curl_inclinado", nombre:"Curl inclinado con mancuernas", series:3, repes:"10-12", descanso_seg:75, tipo:"punto_debil", peso_inicial:5,
      superserie:"A3", alternativas:["curl_barra"]},
    {id:"triceps_polea", nombre:"Tríceps en polea", series:3, repes:"10-12", descanso_seg:75, tipo:"aislamiento", peso_inicial:10,
      superserie:"A3", nota:"La primera serie, para en 12."}
  ]},
  B: { nombre:"SESIÓN B", duracion_min:76, duracion_adaptacion_min:57, ejercicios:[
    {id:"gemelo_prensa", nombre:"Gemelo en prensa", series:4, repes:"15-20", descanso_seg:60, tipo:"punto_debil", peso_inicial:30,
      nota:"Menos peso que en la A, más repes. 2 s abajo.", alternativas:["gemelo_pie"]},
    {id:"extension_cuadriceps", nombre:"Extensión de cuádriceps", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil", peso_inicial:20,
      superserie:"B1"},
    {id:"femoral_sentado", nombre:"Curl femoral sentado", series:3, repes:"10-12", descanso_seg:75, tipo:"punto_debil", peso_inicial:25,
      superserie:"B1", alternativas:["femoral_tumbado"]},
    {id:"remo_barra", nombre:"Remo en máquina (apoyo de pecho)", series:3, repes:"10-12", descanso_seg:150, tipo:"pesado", peso_inicial:35,
      alterna_con:"remo_polea"},
    {id:"press_inclinado", nombre:"Press inclinado con mancuernas", series:3, repes:"8-10", descanso_seg:150, tipo:"pesado", peso_inicial:15,
      alterna_con:"press_militar", nota:"Banco en la marca de 30."},
    {id:"pullover_polea", nombre:"Pullover en polea", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil", peso_inicial:15,
      superserie:"B2"},
    {id:"laterales_polea", nombre:"Laterales en polea", series:3, repes:"12-15", descanso_seg:75, tipo:"punto_debil",
      superserie:"B2", alternativas:["elevaciones_laterales"]},
    {id:"curl_martillo", nombre:"Curl martillo", series:3, repes:"10-12", descanso_seg:75, tipo:"punto_debil", peso_inicial:7.5,
      superserie:"B3"},
    {id:"curl_muneca", nombre:"Curl de muñeca", series:3, repes:"15-20", descanso_seg:60, tipo:"punto_debil", peso_inicial:7.5,
      superserie:"B3", nota:"Sentado, antebrazo apoyado. Peso ligero."},
    {id:"face_pull", nombre:"Face pull", series:3, repes:"15-20", descanso_seg:75, tipo:"aislamiento", peso_inicial:15,
      superserie:"B4"},
    {id:"triceps_cabeza", nombre:"Tríceps por encima de la cabeza (polea)", series:3, repes:"10-12", descanso_seg:75, tipo:"aislamiento", peso_inicial:7.5,
      superserie:"B4", nota:"La versión cómoda del francés."}
  ]}
};

/* Ejercicios que ya no están en la rutina pero siguen en el historial o
   sirven para CAMBIAR. Los ids no se tocan nunca: son la memoria. */
const EJERCICIOS_FUERA = [
  {id:"remo_polea", nombre:"Remo en polea baja", tipo:"pesado"},
  {id:"press_militar", nombre:"Press militar con mancuernas", tipo:"pesado"},
  {id:"hack", nombre:"Hack (sentadilla en máquina)", tipo:"pesado"},
  {id:"gemelo_pie", nombre:"Gemelo de pie", tipo:"punto_debil"},
  {id:"gemelo_sentado", nombre:"Gemelo sentado", tipo:"punto_debil"},
  {id:"elevaciones_laterales", nombre:"Elevaciones laterales con mancuernas", tipo:"aislamiento"},
  {id:"curl_barra", nombre:"Curl de bíceps con barra", tipo:"aislamiento"},
  {id:"sentadilla", nombre:"Sentadilla", tipo:"pesado"},
  {id:"peso_muerto_rumano", nombre:"Peso muerto rumano", tipo:"pesado"},
  {id:"zancadas", nombre:"Zancadas con mancuernas", tipo:"pesado"},
  {id:"fondos", nombre:"Fondos o press francés", tipo:"aislamiento"},
  {id:"agarre_muerto", nombre:"Agarre con peso (farmer hold)", tipo:"punto_debil"}
];

/* Qué cuenta para cada músculo (con los ids antiguos, para que el historial
   siga contando). curl_martillo cuenta en bíceps y en antebrazo. */
const MUSCULOS = {
  gemelo:["gemelo_prensa","gemelo_pie","gemelo_sentado"],
  cuadriceps:["prensa","hack","extension_cuadriceps","sentadilla","zancadas"],
  femoral:["femoral_tumbado","femoral_sentado","peso_muerto_rumano"],
  espalda:["dominadas","remo_barra","remo_polea","pullover_polea"],
  hombro_lateral:["laterales_polea","elevaciones_laterales"],
  hombro_posterior:["face_pull"],
  pecho:["press_banca","press_inclinado","press_militar"],
  biceps:["curl_inclinado","curl_barra","curl_martillo"],
  triceps:["triceps_polea","triceps_cabeza","fondos"],
  antebrazo:["curl_muneca","curl_invertido","curl_martillo","agarre_muerto"]
};

// Tres sesiones por semana es el plan; con dos, cada músculo sigue cayendo dos veces.
const SESIONES_SEMANA = 3;

// Series por semana que tocan con 3 sesiones semanales.
const OBJETIVO_SERIES_SEMANA = {
  espalda:13.5, cuadriceps:13.5, antebrazo:13.5, gemelo:12, femoral:9, hombro_lateral:9,
  biceps:9, triceps:9, pecho:9, hombro_posterior:4.5
};

const NOMBRE_MUSCULO = {
  espalda:"Espalda", cuadriceps:"Cuádriceps", antebrazo:"Antebrazo", gemelo:"Gemelo", femoral:"Femoral",
  hombro_lateral:"Hombro lateral", biceps:"Bíceps", triceps:"Tríceps", pecho:"Pecho y press", hombro_posterior:"Hombro posterior"
};

const REGLAS_PROGRESION = {
  rir:"1-2 repes en recámara, no llegar al fallo",
  metodo:"Doble progresión",
  pasos:[
    "Empiezo con un peso con el que llego al tope bajo del rango dejando 2 repes en recámara.",
    "Cada semana intento una repetición más en cada serie con el mismo peso.",
    "Cuando completo el tope alto en TODAS las series, subo el peso y vuelvo al tope bajo.",
    "La primera serie, paro en lo alto del rango aunque me salgan más."
  ],
  incrementos:"Poleas y máquinas: 2,5 kg. Mancuernas: la siguiente. Prensa: 5 kg.",
  si_no_llego:"Repito el mismo peso la semana siguiente. Pudo ser sueño o comida.",
  si_3_semanas_estancado:"Reviso comida y sueño antes de tocar la rutina.",
  deload:{ cada:"8 semanas", series:"la mitad", peso:"60-70% del habitual",
    nota:"Cada 8 semanas, o antes si estoy reventado varios días seguidos." }
};

const CALENTAMIENTO = {
  general:"3 min de bici o cinta suave, solo para entrar en calor.",
  especifico:"Solo antes del primer ejercicio del día:",
  aproximacion:[
    "1ª serie: barra vacía o muy poco peso, 10 repes",
    "2ª serie: 50% del peso de trabajo, 5 repes",
    "3ª serie: 75% del peso de trabajo, 3 repes"
  ],
  nota:"Las series de aproximación NO cuentan como series de trabajo."
};

/* Técnica de cada ejercicio. `notar` es qué tienes que sentir: sin eso, la
   lista de claves es una postura, no un ejercicio. */
const TECNICA = {
  gemelo_prensa:{ claves:["La parte de debajo de los dedos en el borde de abajo de la plataforma","Rodillas estiradas sin bloquearlas","Bajo los talones hasta estirar del todo y aguanto 2 segundos abajo","Subo hasta arriba del todo, sin rebotar"],
    notar:"El gemelo estirado abajo y quemando arriba. Con la rodilla estirada trabaja la parte que más se ve.",
    seguridad:"Topes de seguridad de la prensa puestos y zapatillas que no resbalen. Si un pie se escurre, paro.", nota:"PUNTO DÉBIL." },
  prensa:{ claves:["Pies a media altura, a la anchura de las caderas","Bajo hondo, rodillas hacia el pecho, sin despegar el culo ni la lumbar","No bloqueo las rodillas arriba"],
    notar:"Cuádriceps y glúteo.", error:"Bajar tanto que se despega la lumbar del respaldo." },
  hack:{ claves:["Espalda pegada al respaldo","Pies a media altura","Bajo hondo y controlado","Subo sin bloquear las rodillas"], notar:"El cuádriceps." },
  extension_cuadriceps:{ claves:["La rodilla alineada con el eje de la máquina","Subo hasta estirar del todo y aprieto 1 segundo","Bajo despacio hasta abajo del todo"],
    notar:"El cuádriceps, sobre todo justo encima de la rodilla. La parte de abajo del recorrido es la que más trabaja esa zona.",
    error:"Bajar de golpe o recortar el recorrido.", nota:"PUNTO DÉBIL: encima de la rodilla." },
  femoral_tumbado:{ claves:["Rodilla justo fuera del borde del banco","Cadera pegada al banco","Subo hasta el final y bajo despacio"],
    notar:"La parte de atrás del muslo.", error:"Levantar la cadera para ayudarte." },
  femoral_sentado:{ claves:["Espalda pegada al respaldo y rodilla alineada con el eje","Llevo el rodillo abajo y atrás hasta el final","Vuelvo despacio hasta estirar"],
    notar:"La parte de atrás del muslo, estirada arriba.", nota:"El que más hace crecer el femoral: con la cadera doblada trabaja más estirado." },
  dominadas:{ claves:["Triángulo o asas paralelas (agarre neutro)","Pecho arriba y tronco un pelín hacia atrás","Tiro llevando los codos abajo y atrás: las manos solo sujetan, como ganchos","Subo despacio hasta estirar los brazos del todo"],
    notar:"Los dorsales, debajo de las axilas. El antebrazo también trabaja.",
    error:"Tirar con los brazos o balancear el tronco.",
    nota:"Sin straps: ese agarre también entrena el antebrazo. Solo straps en la última serie si la mano falla antes que la espalda." },
  remo_barra:{ claves:["Pecho apoyado en el respaldo","Agarre neutro si la máquina lo tiene","Tiro llevando los codos atrás y junto los omóplatos 1 segundo","Vuelvo estirando los brazos del todo"],
    notar:"El medio de la espalda y los dorsales.", error:"Despegar el pecho del apoyo para tirar con impulso." },
  remo_polea:{ claves:["Sentado, pies en los apoyos y rodillas un poco dobladas","Espalda recta","Tiro del agarre hacia la tripa con los codos pegados","Junto los omóplatos 1 segundo y vuelvo estirando los brazos sin encorvarme"],
    notar:"El medio de la espalda y los dorsales.", error:"Balancear el tronco: es lo que carga la lumbar." },
  pullover_polea:{ claves:["Polea alta con barra recta o cuerda","Un paso atrás, tronco un poco inclinado y espalda recta","Brazos casi estirados, codos un pelín doblados y fijos","Bajo la barra en arco hasta los muslos y subo despacio hasta notar el estirón"],
    notar:"Los lados de la espalda, debajo de las axilas: lo que ensancha.",
    error:"Doblar los codos y empujar: entonces lo notas en tríceps o pecho." },
  face_pull:{ claves:["Polea a la altura de la frente, con cuerda","Agarro con los pulgares hacia mí","Tiro hacia la cara separando las manos, con los codos a la altura de los hombros","Acabo como sacando bíceps, aguanto 1 segundo y vuelvo despacio"],
    notar:"La parte de atrás del hombro y entre los omóplatos.",
    error:"Subir los hombros hacia las orejas: lo notas en el cuello." },
  press_banca:{ claves:["Escápulas juntas y retraídas contra el banco","Pies firmes en el suelo","Barra al pecho medio, codos a 45-70°","Toco el pecho suave, no reboto","La primera serie, para en lo alto del rango aunque salgan más"],
    notar:"El pecho.", seguridad:"Con peso alto pido ayuda o uso el rack de seguridad." },
  press_inclinado:{ claves:["Banco en la marca de 30 (el móvil marcará 25-29°: es lo mismo)","Bajo hasta notar estiramiento en el pecho","Trayectoria algo hacia dentro al subir"], notar:"La parte de arriba del pecho." },
  press_militar:{ claves:["Con mancuernas, sentado y con respaldo","Bajo hasta la altura de las orejas","Subo sin chocar las mancuernas","Abdomen apretado"],
    notar:"La parte de delante del hombro.", error:"Arquear la lumbar para subir más peso." },
  laterales_polea:{ claves:["Polea baja, a un brazo, de lado a la máquina","El cable pasa por delante del cuerpo","Subo con el codo un pelín doblado hasta la altura del hombro","Bajo despacio"],
    notar:"El lado del hombro: lo que más ensancha visto de frente.",
    error:"Subir con impulso o encoger el hombro.", nota:"Con la polea se sube de 2,5 en 2,5 kg." },
  curl_inclinado:{ claves:["Banco a 45-60°, espalda pegada al respaldo","Brazos colgando un poco por detrás del cuerpo","Subo sin adelantar los codos","Bajo del todo, despacio"],
    notar:"El bíceps estirado abajo y apretado arriba.", error:"Despegar la espalda o adelantar los codos." },
  curl_martillo:{ claves:["Agarre neutro, palmas mirándose","Codos pegados y quietos","Sin balancear"], notar:"El bíceps y la parte de arriba del antebrazo.", nota:"PUNTO DÉBIL: antebrazo." },
  curl_invertido:{ claves:["Barra Z o recta (o barra en la polea baja) cogida por encima, palmas hacia abajo","Manos a la anchura de los hombros y codos pegados","Subo hasta el hombro sin balancearme y bajo despacio"],
    notar:"La parte de arriba del antebrazo, cerca del codo.", error:"Balancearse: pesa bastante menos que el curl normal.", nota:"PUNTO DÉBIL." },
  curl_muneca:{ claves:["Sentado, antebrazos en el banco o en los muslos, palmas arriba","Las muñecas fuera del borde","Dejo rodar la mancuerna hasta los dedos y subo la muñeca todo lo que pueda","Despacio, sin mover el codo"],
    notar:"Quemazón en la parte de dentro del antebrazo.", error:"Dar tirones: sufre la muñeca. Peso ligero y 15-20 repes.", nota:"PUNTO DÉBIL." },
  triceps_polea:{ claves:["Codos pegados al cuerpo y quietos","Estiro del todo abajo","Vuelvo hasta la altura del pecho"], notar:"El tríceps." },
  triceps_cabeza:{ claves:["De espaldas a la polea, cuerda por detrás de la cabeza","Un pie adelantado y el tronco un poco inclinado","Codos apuntando hacia delante y quietos","Estiro los brazos hacia delante y arriba; vuelvo hasta que las manos queden detrás de la cabeza"],
    notar:"El tríceps estirado, sobre todo la parte pegada al cuerpo.", error:"Abrir los codos o arquear la espalda.", nota:"La versión cómoda del francés." },

  /* Fuera de la rutina, pero siguen en el historial y en CAMBIAR. */
  sentadilla:{ claves:["Barra en trapecios, no en el cuello","Pies anchura hombros, puntas algo hacia fuera","Bajo empujando caderas atrás y rodillas hacia fuera","Bajo hasta muslo paralelo al suelo o algo más","Espalda recta, mirada al frente","Subo empujando con los talones"], notar:"Cuádriceps y glúteo.", error:"Que se junten las rodillas al subir." },
  peso_muerto_rumano:{ claves:["Rodillas ligeramente flexionadas y FIJAS","Barra pegada a las piernas, empujo el culo atrás","Bajo hasta notar el estirón en el femoral (media espinilla aprox)","Espalda totalmente recta"], notar:"El femoral estirado.", error:"Se siente en el femoral, NO en la lumbar. Si duele la lumbar, estoy curvando la espalda." },
  zancadas:{ claves:["Paso largo","Bajo hasta que la rodilla de atrás casi toca el suelo","Tronco erguido","La rodilla delantera no pasa mucho de la punta del pie"], notar:"Cuádriceps y glúteo de la pierna de delante." },
  gemelo_pie:{ claves:["RANGO COMPLETO: bajo el talón todo lo que pueda y subo del todo","Pausa de 1 seg abajo y 1 arriba","Lento, sin rebotar"], notar:"El gemelo estirado abajo.", error:"Hacerlo rápido con rebote. No sirve de nada.", nota:"PUNTO DÉBIL." },
  gemelo_sentado:{ claves:["Igual pero sentado, trabaja el sóleo","Repes altas 15-20","Pausa abajo"], notar:"La parte de abajo del gemelo.", nota:"PUNTO DÉBIL." },
  elevaciones_laterales:{ claves:["Peso ligero, esto no es de ir fuerte","Subo hasta altura del hombro, no más","Codo algo flexionado, subo con el codo no con la mano","Bajo lento"], notar:"El lado del hombro.", error:"Usar impulso con la espalda.", nota:"El salto de mancuerna (5 a 7,5 kg) es demasiado: por eso ahora van en polea." },
  curl_barra:{ claves:["Codos pegados al cuerpo y quietos","Sin balancear la espalda","Bajo controlado"], notar:"El bíceps." },
  agarre_muerto:{ claves:["Cojo dos mancuernas pesadas y aguanto de pie","30-45 segundos hasta no poder más"], notar:"El antebrazo entero.", nota:"PUNTO DÉBIL." }
};

/* Las medidas: 13 puntos, los brazos y los muslos por los dos lados. Con el
   cómo medir en cada uno, que si no, cada vez se mide distinto y la
   comparación no vale nada. */
const MEDIDAS_GENERAL = "Un día sin entrenar, en ayunas o antes de comer. Cinta flexible, de pie y relajado, pegada a la piel sin apretar. Cada medida dos veces. Pecho y cintura, justo después de soltar el aire normal.";

const MEDIDAS_CAMPOS = [
  {grupo:"Tronco", campos:[
    {clave:"cuello", nombre:"Cuello", como:"Justo debajo de la nuez, mirando al frente."},
    {clave:"hombros", nombre:"Hombros", como:"Vuelta entera con los brazos dentro, por lo más ancho de los hombros."},
    {clave:"pecho", nombre:"Pecho", como:"A la altura de los pezones, brazos abajo."},
    {clave:"cintura", nombre:"Cintura", como:"A la altura del ombligo, sin meter tripa."},
    {clave:"cadera", nombre:"Cadera", como:"Por lo más ancho del culo, pies juntos."}
  ]},
  {grupo:"Brazos", campos:[
    {clave:"brazo_relajado_izq", nombre:"Brazo relajado izq.", como:"Colgando, a mitad entre hombro y codo."},
    {clave:"brazo_relajado_der", nombre:"Brazo relajado der.", como:"Colgando, a mitad entre hombro y codo."},
    {clave:"brazo_contraido_izq", nombre:"Brazo contraído izq.", como:"Puño al hombro apretando, por el punto más alto del bíceps."},
    {clave:"brazo_contraido_der", nombre:"Brazo contraído der.", como:"Puño al hombro apretando, por el punto más alto del bíceps."},
    {clave:"antebrazo", nombre:"Antebrazo", como:"Brazo estirado y mano abierta, por lo más ancho."},
    {clave:"muneca", nombre:"Muñeca", como:"Por lo más estrecho, entre la mano y el huesito."}
  ]},
  {grupo:"Piernas", campos:[
    {clave:"muslo_alto_izq", nombre:"Muslo alto izq.", como:"Justo debajo del pliegue del culo."},
    {clave:"muslo_alto_der", nombre:"Muslo alto der.", como:"Justo debajo del pliegue del culo."},
    {clave:"encima_rodilla", nombre:"Encima de la rodilla", como:"10 cm por encima del borde de arriba de la rótula, de pie y sin apretar el cuádriceps."},
    {clave:"gemelo", nombre:"Gemelo", como:"Por lo más ancho, de pie."},
    {clave:"tobillo", nombre:"Tobillo", como:"Por lo más estrecho, encima de los huesitos."}
  ]}
];

/* La primera medida completa, la del 3 de diciembre. Se carga una sola vez.
   El peso de ese día (67,3 kg tras 16 h sin comer) no se guarda como pesaje:
   no es comparable con los demás. */
const MEDIDA_INICIAL = {
  fecha:"2026-12-03", cuello:35.9, hombros:112, pecho:87.5, cintura:84, cadera:92.5,
  brazo_relajado_izq:31, brazo_relajado_der:31, brazo_contraido_izq:33, brazo_contraido_der:33,
  antebrazo:25, muneca:16, muslo_alto_izq:56, muslo_alto_der:56, encima_rodilla:42, gemelo:33, tobillo:20.5,
  nota:"En ayunas (16 h), sin entrenar ese día, cinta flexible. Peso 67,3 kg en esas condiciones (no comparable con los pesajes)."
};

const MEDIDAS_OBJETIVO = {
  proporcionado:{ etiqueta:"Proporcionado", plazo:"~1 año", peso:71.3, grasa:14, cuello:37, hombros:117, pecho:94, cintura:81, cadera:91,
    brazo_relajado:33.5, brazo_contraido:35.5, antebrazo:27, muslo_alto:56.5, encima_rodilla:44, gemelo:34.5 },
  estetico:{ etiqueta:"Estético", plazo:"~4-5 años", peso:77.9, grasa:11, cuello:38, hombros:123, pecho:103, cintura:78.5, cadera:90,
    brazo_relajado:35.5, brazo_contraido:37.5, antebrazo:30, muslo_alto:57, encima_rodilla:46, gemelo:36.5 }
};

/* Lo que se compra en el Mercadona, con raciones de verdad.
   Valores por ración, redondeados. Si tu etiqueta dice otra cosa (cambian las
   recetas), edítalo desde COMIDA y se guarda como tuyo para siempre. */
const ALIMENTOS = [
  // --- Proteína ---
  {id:"huevo", nombre:"Huevo", racion:"1 ud (M)", proteina_g:6.5, kcal:80, cat:"Proteína"},
  {id:"pollo", nombre:"Pechuga de pollo", racion:"150 g", proteina_g:35, kcal:175, cat:"Proteína"},
  {id:"muslo_pollo", nombre:"Contramuslo de pollo", racion:"150 g", proteina_g:28, kcal:270, cat:"Proteína"},
  {id:"carne_picada", nombre:"Carne picada de ternera", racion:"150 g", proteina_g:30, kcal:290, cat:"Proteína"},
  {id:"atun_aceite", nombre:"Atún claro en aceite", racion:"1 lata escurrida", proteina_g:12, kcal:105, cat:"Proteína"},
  {id:"atun_natural", nombre:"Atún claro al natural", racion:"1 lata escurrida", proteina_g:13, kcal:60, cat:"Proteína"},
  {id:"pavo_lonchas", nombre:"Pechuga de pavo en lonchas", racion:"3 lonchas (60 g)", proteina_g:12, kcal:70, cat:"Proteína"},
  {id:"jamon_york", nombre:"Jamón cocido", racion:"3 lonchas (60 g)", proteina_g:11, kcal:80, cat:"Proteína"},
  {id:"merluza", nombre:"Merluza", racion:"200 g", proteina_g:34, kcal:150, cat:"Proteína"},
  {id:"salmon", nombre:"Salmón", racion:"150 g", proteina_g:30, kcal:310, cat:"Proteína"},
  {id:"caballa", nombre:"Caballa en aceite", racion:"1 lata escurrida", proteina_g:15, kcal:180, cat:"Proteína"},
  {id:"proteina_polvo", nombre:"Proteína en polvo", racion:"1 cacito (30 g)", proteina_g:24, kcal:120, cat:"Proteína"},

  // --- Lácteos ---
  {id:"leche_vaso", nombre:"Leche entera", racion:"vaso (250 ml)", proteina_g:8, kcal:160, cat:"Lácteos"},
  {id:"yogur_griego", nombre:"Yogur estilo griego natural", racion:"1 ud (125 g)", proteina_g:5, kcal:160, cat:"Lácteos"},
  {id:"yogur_griego_ligero", nombre:"Yogur griego ligero natural", racion:"1 ud (125 g)", proteina_g:7, kcal:75, cat:"Lácteos"},
  {id:"yogur_natural", nombre:"Yogur natural", racion:"1 ud (125 g)", proteina_g:4.5, kcal:80, cat:"Lácteos"},
  {id:"queso_batido", nombre:"Queso batido 0%", racion:"1 vaso (250 g)", proteina_g:20, kcal:120, cat:"Lácteos"},
  {id:"queso_fresco", nombre:"Queso fresco de Burgos", racion:"100 g", proteina_g:12, kcal:170, cat:"Lácteos"},
  {id:"queso_curado", nombre:"Queso curado", racion:"40 g", proteina_g:11, kcal:160, cat:"Lácteos"},

  // --- Hidratos ---
  {id:"arroz", nombre:"Arroz cocido", racion:"plato (200 g)", proteina_g:5, kcal:260, cat:"Hidratos"},
  {id:"pasta", nombre:"Pasta cocida", racion:"plato (200 g)", proteina_g:10, kcal:300, cat:"Hidratos"},
  {id:"patata", nombre:"Patata cocida o al horno", racion:"250 g", proteina_g:5, kcal:215, cat:"Hidratos"},
  {id:"pan_molde", nombre:"Pan de molde", racion:"2 rebanadas", proteina_g:5, kcal:150, cat:"Hidratos"},
  {id:"pan_barra", nombre:"Pan de barra", racion:"1/4 de barra (80 g)", proteina_g:7, kcal:210, cat:"Hidratos"},
  {id:"avena", nombre:"Copos de avena", racion:"60 g", proteina_g:8, kcal:225, cat:"Hidratos"},
  {id:"lentejas", nombre:"Lentejas cocidas", racion:"1 bote (400 g)", proteina_g:16, kcal:280, cat:"Hidratos"},

  // --- Grasas ---
  {id:"aceite", nombre:"Aceite de oliva virgen extra", racion:"1 cucharada", proteina_g:0, kcal:120, cat:"Grasas"},
  {id:"frutos_secos", nombre:"Frutos secos (almendra, nuez)", racion:"puñado (30 g)", proteina_g:6, kcal:180, cat:"Grasas"},
  {id:"cacahuetes", nombre:"Cacahuetes", racion:"puñado (30 g)", proteina_g:8, kcal:170, cat:"Grasas"},
  {id:"crema_cacahuete", nombre:"Crema de cacahuete", racion:"2 cucharadas (30 g)", proteina_g:8, kcal:180, cat:"Grasas"},
  {id:"aguacate", nombre:"Aguacate", racion:"medio", proteina_g:2, kcal:160, cat:"Grasas"},

  // --- Fruta ---
  {id:"platano", nombre:"Plátano", racion:"1 ud", proteina_g:1.5, kcal:110, cat:"Fruta"},
  {id:"manzana", nombre:"Manzana", racion:"1 ud", proteina_g:0.5, kcal:80, cat:"Fruta"},
  {id:"naranja", nombre:"Naranja", racion:"1 ud", proteina_g:1, kcal:70, cat:"Fruta"},

  // --- Comidas montadas ---
  {id:"batido_completo", nombre:"Batido completo (leche semi, plátano, galleta, avena, nueces y 1 cacito)", racion:"1 vaso grande", proteina_g:48, kcal:870, cat:"Rápido"},
  {id:"batido_casero", nombre:"Batido: leche, plátano y crema de cacahuete", racion:"1 vaso grande", proteina_g:17, kcal:470, cat:"Rápido"},
  {id:"bocadillo_atun", nombre:"Bocadillo de atún", racion:"1 ud", proteina_g:20, kcal:450, cat:"Rápido"},
  {id:"bocadillo_tortilla", nombre:"Bocadillo de tortilla", racion:"1 ud", proteina_g:19, kcal:480, cat:"Rápido"},
  {id:"arroz_atun", nombre:"Arroz precocido con atún y aceite", racion:"1 plato", proteina_g:18, kcal:700, cat:"Rápido"},
  {id:"huevos_plancha", nombre:"Dos huevos a la plancha", racion:"2 ud", proteina_g:13, kcal:200, cat:"Rápido"}
];

const CATEGORIAS_ALIMENTOS = ["Proteína", "Lácteos", "Hidratos", "Grasas", "Fruta", "Rápido"];

/* El día de comida, en cuatro bloques. No es un diario de alimentos: es la
   lista de lo que hay que meterse al cuerpo, para marcarla y ya está. Los
   gramos y las kcal son del plan, aproximados a propósito: la báscula y el
   espejo mandan sobre cualquier cuenta. */
const COMIDAS_DIA = [
  {id:"batido", nombre:"Batido completo", cuando:"Al levantarte", proteina_g:48, kcal:870,
   que:"Leche, plátano, galleta, avena, nueces y 1 cacito de proteína. Si no hay tiempo, hecho la noche antes."},
  {id:"comida", nombre:"Comida", cuando:"Mediodía", proteina_g:40, kcal:900,
   que:"Plato grande de lo de casa + pan + fruta."},
  {id:"merienda", nombre:"Merienda", cuando:"En la mochila", proteina_g:22, kcal:520,
   que:"Bocadillo de jamón, atún o pavo + fruta, o cottage con frutos secos."},
  {id:"cena", nombre:"Cena", cuando:"Noche", proteina_g:28, kcal:710,
   que:"Huevos, atún o carne + pan, patata o arroz. Aunque sea tarde, no te la saltes."}
];

const MENUS = {
  dia_gym:[
    {hora:"Al levantarte", que:"Batido completo: leche, plátano, galleta, avena, nueces y 1 cacito de proteína (≈870 kcal y 48 g). Si no hay tiempo, hecho la noche antes."},
    {hora:"Comida", que:"Plato grande de lo de casa + pan + fruta."},
    {hora:"Merienda (en la mochila)", que:"Bocadillo de jamón, atún o pavo + fruta, o cottage + frutos secos."},
    {hora:"Cena", que:"Huevos, atún o carne + pan, patata o arroz. Aunque sea tarde, no te la saltes."}
  ],
  lunes_prisa:{ problema:"Llego a las 14:30 corriendo, ducha, comida y salgo.",
    solucion:"Comida hecha del día antes.",
    plan_b:"Arroz precocido (2 min) + lata de atún + chorro de aceite = 3 min y 700 kcal." },
  martes_jueves:{ problema:"Llego a las 23:00 sin cenar.",
    solucion:"Llevo comida: bocadillo de tortilla o pavo con queso sobre las 18:30.",
    al_llegar:"Yogur griego + frutos secos + leche, o dos huevos a la plancha." },
  domingo:[
    {hora:"08:30", que:"Plátano + leche"},
    {hora:"10:45", que:"Batido: leche + plátano + crema de cacahuete (mientras me visto)"},
    {hora:"14:30", que:"Comida en familia"}
  ],
  salvavidas:["Plátanos","Frutos secos","Leche entera"]
};

const COMPRA = {
  proteina:["Huevos (2-3 docenas/semana)","Pechuga de pollo","Muslos de pollo","Carne picada ternera","Atún en lata","Pavo o jamón york","Leche entera","Yogur griego natural","Queso fresco","Queso curado"],
  grasas:["Aceite de oliva","Cacahuetes","Almendras","Nueces","Crema de cacahuete","Aguacate"],
  hidratos:["Arroz","Pan","Pasta","Patatas","Avena"],
  fruta_verdura:["Plátanos","Manzanas","Naranjas","Verdura variada"],
  esenciales:["Huevos","Leche entera","Pollo","Plátanos","Aceite de oliva","Arroz"],
  mensaje_madre:"Que haya siempre huevos, leche entera, pollo y plátanos en casa."
};

const SUPLEMENTOS = {
  si:[
    {nombre:"Creatina monohidrato", dosis:"5 g al día", cuando:"La hora da igual, también días sin entrenar", nota:"Sin fase de carga. Tarda 3-4 semanas en notarse. NO la dejo porque \"no la noto\". Si la dejas unas semanas, al volver se recupera algo de peso en agua: es normal."},
    {nombre:"Proteína en polvo", dosis:"1 cacito", cuando:"Solo si no llego a los gramos comiendo", nota:"No es magia, es comida cómoda."},
    {nombre:"Vitamina D", cuando:"Si no me da el sol."},
    {nombre:"Multivitamínico", nota:"Opcional. No hace daño ni milagros."}
  ],
  no:["Preentrenos","BCAA","Quemadores de grasa","Boosters de testosterona","Glutamina","Esteroides"]
};

const SUENO = {
  diagnostico:"Si las alarmas no me despiertan es que no duermo suficiente.",
  error_pasado:"Alarmas cada 2 minutos. Eso enseña al cerebro que la primera no significa nada.",
  para_despertarme:["UNA sola alarma","Móvil al otro lado de la habitación","Luz inmediata, todas las luces","Agua fría en la cara al estar de pie","Cero snooze"],
  para_dormirme:["Móvil fuera de la cama a partir de las 22:30","Nada de siestas largas","Habitación oscura y fresca","Nada de cafeína después de las 15:00"],
  clave:"No puedo forzarme a dormir, pero sí a despertarme. Fijo la hora de levantarme y la respeto. En 4-5 días el sueño se adelanta solo.",
  como_empiezo:"NO empiezo a las 5:25. Primera semana me levanto a las 6:30 sin gym. Adelanto 15 min cada dos días.",
  minimo:"Días de gym: 6,5 h mínimo. Miércoles, sábado y domingo: lo que necesite, sin culpa.",
  alarma:"Si en 2-3 semanas sigo sin poder despertarme durmiendo 7h seguidas, lo miro con un médico."
};

const ALCOHOL = {
  regla:"No hace falta dejarlo.",
  efectos:["Baja la síntesis proteica unas horas","Empeora el sueño aunque me duerma antes","Calorías vacías (en mi caso casi juega a favor)"],
  reglas:["No beber la noche antes de un día de gym (libres: viernes y sábado)","Comer antes o durante, nunca en ayunas","Agua entre copas"],
  dano:"No es la cerveza del viernes, es la noche de ocho copas."
};

const PROBLEMAS = [
  {p:"El gym está lleno", s:"Cambio el orden. Hago otro ejercicio y vuelvo. Nunca me voy sin entrenar por eso."},
  {p:"Solo tengo 30 minutos", s:"Hago los 3-4 primeros: van en orden de importancia."},
  {p:"Me he saltado un día", s:"No pasa nada: la próxima vez hago la que tocaba. No meto dos sesiones en un día."},
  {p:"Llevo 2 semanas sin progresar", s:"1) ¿Como suficiente? 2) ¿Duermo? 3) ¿Necesito deload? Casi nunca es la rutina."},
  {p:"Dolor muscular", s:"Normal, sigo."},
  {p:"Dolor articular", s:"Paro ese ejercicio, lo cambio por otro que no duela."},
  {p:"Dolor lumbar en peso muerto rumano", s:"Estoy curvando la espalda. Bajo el peso y reviso técnica."},
  {p:"Dolor más de una semana", s:"Fisio o médico."},
  {p:"Me he levantado tarde", s:"Voy por la tarde si puedo, o lo muevo. Un día no rompe nada."},
  {p:"Estoy reventado y no quiero ir", s:"Voy, hago la mitad y me voy. Mantener el hábito vale más que cualquier sesión perfecta."},
  {p:"Tengo obra toda la semana", s:"Voy cuando pueda (tarde, sábado o domingo) y sigo la rotación A/B. Sin culpa."},
  {p:"No sé si voy a poder mantener esto", s:"Si una semana solo puedo 2 días, hago 2: cada músculo se trabaja dos veces igualmente."},
  {p:"El peso no sube", s:"Si en 2 semanas no subo: un vaso de leche o un segundo bocadillo al día."},
  {p:"Se me cansan los antebrazos en el jalón", s:"Agarre neutro y manos como ganchos. Straps solo en la última serie si la mano falla antes que la espalda."},
  {p:"Me molesta la espalda baja", s:"Nada de sentadilla ni rumano. Si el dolor baja por la pierna, hay hormigueo o no mejora en una semana: médico."}
];

const NO_HAGO = {
  "En el gym":["No cambio de rutina cada dos semanas","No llevo todas las series al fallo total","No hago cardio largo","No me vacío en la primera serie","No copio las cargas del de al lado","No entreno con prisa los ejercicios pesados"],
  "Con la comida":["No entreno en ayunas totales (plátano + leche mínimo)","No me salto comidas por prisa","No confío en el batido para llegar a la proteína"],
  "Con los suplementos":["No dejo la creatina \"porque no la noto\"","No compro preentrenos, quemadores, BCAA ni boosters","Nada de esteroides"],
  "Con la constancia":["No decido por la mañana si voy, eso ya se decidió anoche","No abandono la semana entera por fallar un día","No me peso cada día","No espero ver cambios en un mes"],
  "Con el sueño":["No sacrifico sueño para meter una sesión extra","No me meto en el móvil hasta tarde si me levanto a las 5:25"]
};

const EXPECTATIVAS = [
  {mes:"Diciembre", que:"Volver a 69 kg: el agua de la creatina y no saltarse comidas.", peso:"~69 kg"},
  {mes:"Enero-marzo", que:"+1 kg al mes. La ropa más justa de hombros y brazos.", peso:"~71,5 kg en marzo"},
  {mes:"Marzo", que:"Medidas y fotos. Decidir si 6-8 semanas comiendo un poco menos antes del verano, para que se marque la V.", peso:""},
  {mes:"~1 año", que:"Cuerpo proporcionado: ninguna parte se queda atrás.", peso:"~71-72 kg con ~14 % de grasa"},
  {mes:"4-5 años", que:"Cuerpo estético: hombros 1,57 veces la cintura; brazo, gemelo y cuello casi iguales.", peso:"~78 kg con ~11 % de grasa"}
];

const CALENDARIO = [
  {fecha:"Hasta el 7 sep", que:"Ecuador. Dormir todo lo que pueda."},
  {fecha:"8-11 sep", que:"Adelantar 1h el sueño cada día antes del vuelo."},
  {fecha:"11 sep", que:"Vuelo. Duermo según hora española."},
  {fecha:"12 sep", que:"Llego por la tarde. Nada de siesta larga (máx 20 min). Aguantar hasta las 23:00."},
  {fecha:"13 sep", que:"Predicación 10:00. Luz de mañana, perfecto para reajustar."},
  {fecha:"14 sep", que:"Recuperar."},
  {fecha:"15 sep", que:"Apuntarme al Synergym. Sesión suave. FOTO DEL DÍA 1. Peso inicial."},
  {fecha:"16 sep", que:"Segunda sesión suave."},
  {fecha:"17-21 sep", que:"Roma."},
  {fecha:"22 sep", que:"EMPIEZA EL PLAN DE VERDAD", destacado:true}
];

const FRASES = [
  "Ve, haz la mitad y vete. Mantener el hábito vale más que cualquier sesión perfecta.",
  "Aparecer vale más que la sesión perfecta.",
  "Un mal día no rompe la semana. Solo la rompe abandonarla.",
  "Tres días sostenidos un año dan mucho más que cinco días sostenidos tres semanas.",
  "El músculo se construye durmiendo, no levantando.",
  "Si la báscula no sube, no hay músculo. Batido y merienda, todos los días.",
  "No decido por la mañana si voy. Eso ya se decidió anoche.",
  "Media sesión hecha es infinitamente mejor que una sesión saltada.",
  "Los gemelos y los antebrazos tardan. Paciencia con ellos.",
  "Fracasar no es fallar un día. Es dejar de ir tres semanas porque una salió mal."
];

const CHECKLIST_ITEMS = [
  {id:"ropa", txt:"Ropa de gym preparada"},
  {id:"mochila", txt:"Mochila y botella listas"},
  {id:"alarma", txt:"Alarma puesta (UNA sola)"},
  {id:"movil", txt:"Móvil al otro lado de la habitación"},
  {id:"comida", txt:"Plátano y leche localizados"}
];
