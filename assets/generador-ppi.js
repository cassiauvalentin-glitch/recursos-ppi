/* Generador del borrador del PPI (ejes del Anexo II, Res. CFE 311/16). Todo corre en el navegador: no se guarda ni se envía nada. */
(function () {
  "use strict";
  var semilla = 1;
  function azar() { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; }
  function una(lista) { return lista[Math.floor(azar() * lista.length)]; }
  function $(id) { return document.getElementById(id); }
  function marcados(nombre) {
    return Array.prototype.slice.call(document.querySelectorAll('input[name="' + nombre + '"]:checked')).map(function (x) { return x.value; });
  }
  function enumerar(items) {
    if (items.length === 0) return "";
    if (items.length === 1) return items[0];
    // si algún ítem ya trae comas o una «y», se separa con punto y coma para que no se mezclen
    var largo = items.some(function (x) { return /,| y /.test(x); });
    if (largo) return items.slice(0, -1).join("; ") + "; y " + items[items.length - 1];
    return items.slice(0, -1).join(", ") + " y " + items[items.length - 1];
  }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
  function limpio(t) { return (t || "").trim().replace(/\.$/, ""); }

  var BARRERAS = {
    didacticas: "barreras didácticas: formatos de las actividades, tiempos de resolución y modos de evaluación",
    comunicacion: "barreras de la comunicación: comprensión de consignas orales y escritas, y formas de expresar lo aprendido",
    actitudinales: "barreras sociales y actitudinales: vínculos con pares e información del grupo y de los adultos sobre los apoyos",
    fisicas: "barreras de acceso físico: desplazamientos, ubicación en el aula y uso de los espacios comunes"
  };

  // apoyo: [texto, tipo de configuración según el Anexo III de la Res. CFE 311/16]
  var APOYOS = {
    consignas: ["consignas breves, dadas por partes y en forma personalizada", "Asesoramiento y orientación"],
    tiempo: ["tiempo adicional para resolver actividades y evaluaciones", "Asesoramiento y orientación"],
    evaluacion: ["evaluaciones con formato adecuado a sus modos de aprender", "Asesoramiento y orientación"],
    ubicacion: ["ubicación en el aula que favorezca la atención y la participación", "Asesoramiento y orientación"],
    pausas: ["pausas activas y fragmentación de las tareas largas", "Asesoramiento y orientación"],
    lectura: ["lectura en voz alta de consignas y textos por parte del docente", "Asesoramiento y orientación"],
    copia: ["copia impresa de lo que hay que realizar, en lugar del copiado del pizarrón", "Provisión de recursos"],
    concreto: ["material concreto y manipulable para los contenidos de Matemática", "Provisión de recursos"],
    agenda: ["agenda visual y anticipación de rutinas y cambios", "Provisión de recursos"],
    tecnologia: ["recursos tecnológicos (tablet, lector de pantalla, ampliación de textos u otros)", "Provisión de recursos"],
    espacios: ["adecuación de espacios y recorridos para el desplazamiento autónomo", "Provisión de recursos"],
    anticipacion: ["presentación anticipada de las actividades al docente de apoyo a la inclusión", "Cooperación y acción coordinada"],
    pares: ["trabajo cooperativo y tutoría entre pares", "Cooperación y acción coordinada"],
    pareja: ["planificación en pareja pedagógica entre el docente del nivel y el de Educación Especial", "Cooperación y acción coordinada"],
    lsa: ["intermediación en Lengua de Señas Argentina", "Cooperación y acción coordinada"],
    externos: ["articulación con los profesionales externos que acompañan su trayectoria", "Cooperación y acción coordinada"],
    familia: ["encuentros periódicos con la familia para revisar metas y estrategias", "Seguimiento"]
  };
  var ORDEN_TIPOS = ["Asesoramiento y orientación", "Provisión de recursos", "Cooperación y acción coordinada", "Seguimiento"];

  var MODOS = {
    acceso: [
      "se trabajarán los contenidos previstos para {curso}, con los apoyos y ajustes de acceso que se detallan en este proyecto",
      "se sostienen los propósitos y contenidos de {curso}; los ajustes se hacen en la forma de presentar las actividades, los tiempos y la evaluación",
      "accede a los contenidos de {curso} con los apoyos previstos, sin modificar los propósitos del área"
    ],
    prio: [
      "se priorizarán los contenidos centrales de {curso}, organizados en metas de corto plazo y con tiempos flexibles",
      "se seleccionan los contenidos prioritarios de {curso} y se secuencian en pasos graduados, con evaluación de proceso",
      "se trabajará con una selección de contenidos priorizados de {curso}, que se revisará en cada instancia de seguimiento"
    ],
    anteriores: [
      "se incorporan contenidos prioritarios de años anteriores, necesarios para avanzar hacia los de {curso}",
      "se retoman contenidos prioritarios de años anteriores y se articulan con los temas que trabaja el grupo",
      "la propuesta incluye contenidos prioritarios de años anteriores, trabajados en el marco de las mismas clases que el resto del grupo"
    ]
  };

  var ESPECIFICOS = {
    autonomia: "autonomía y autodeterminación",
    sociales: "habilidades sociales",
    autocuidado: "autocuidado",
    vida: "actividades de la vida diaria",
    movilidad: "orientación y movilidad",
    lsa: "Lengua de Señas Argentina",
    braille: "Sistema Braille"
  };
  var LUGAR = {
    nivel: "en la escuela del nivel",
    especial: "en la escuela de Educación Especial",
    ambas: "entre la escuela del nivel y la escuela de Educación Especial",
    otro: "en otro espacio educativo"
  };
  var ORGANIZACION = {
    grupos: "trabajo en grupos pequeños",
    tutor: "trabajo en pareja con un compañero tutor",
    mediacion: "momentos de trabajo individual con mediación del adulto",
    rutinas: "rutinas estables y anticipación de los cambios",
    roles: "roles definidos dentro de los trabajos grupales"
  };
  var EVALUACION = {
    proceso: "evaluación de proceso a partir de los trabajos y registros de clase, además de las instancias escritas",
    tiempo: "mayor tiempo para resolver",
    oral: "posibilidad de responder en forma oral",
    items: "menor cantidad de consignas por hoja, presentadas de a una",
    visual: "apoyos visuales o material concreto durante la evaluación",
    lectura: "lectura de las consignas por parte del docente"
  };
  var AREAS_NIVEL = {
    primario: ["Prácticas del Lenguaje", "Matemática", "Ciencias Sociales", "Ciencias Naturales"],
    inicial: ["Prácticas del Lenguaje", "Matemática", "Ambiente natural y social", "Juego"],
    secundario: ["Lengua y Literatura", "Matemática", "Ciencias Sociales", "Ciencias Naturales"]
  };
  var CURSO_DEFECTO = { primario: "su grado", inicial: "su sala", secundario: "su año" };
  var DOCENTE_NIVEL = { primario: "docente de grado", inicial: "docente de sala", secundario: "profesores de cada espacio curricular" };

  function datos() {
    return {
      nombre: ($("nombre").value || "").trim(),
      genero: $("genero").value,
      nivel: $("nivel").value,
      curso: ($("curso").value || "").trim(),
      anio: ($("anio").value || "").trim() || "2027",
      barreras: marcados("barrera"),
      apoyos: marcados("apoyo"),
      especificos: marcados("especifico"),
      lugar: $("lugar").value,
      organizacion: marcados("org"),
      evaluacion: marcados("eval"),
      familia: $("familia").value,
      revision: $("revision").value,
      extra: ($("extra").value || "").trim()
    };
  }

  function armar() {
    var d = datos();
    var art = d.genero === "a" ? "la" : "el";
    var N = d.nombre || (art + " estudiante");
    var curso = d.curso || CURSO_DEFECTO[d.nivel];
    var p = [];

    p.push("PROYECTO PEDAGÓGICO INDIVIDUAL PARA LA INCLUSIÓN (PPI)");
    p.push("Ciclo lectivo " + d.anio + " · Borrador para revisar con el equipo");
    p.push("");
    p.push("1. Datos generales");
    p.push("Estudiante: " + (d.nombre || "[nombre o iniciales]") + " · Nivel " + d.nivel + (d.curso ? " · " + d.curso : "") + ".");
    p.push("[Completá en la planilla de tu jurisdicción: fecha de nacimiento, trayectoria escolar, datos de la familia o responsable legal, escuelas y docentes que intervienen, equipo externo e integrantes del equipo escolar (ejes 1 a 7 del Anexo II).]");

    p.push("");
    p.push("2. Barreras para el aprendizaje y la participación");
    if (d.barreras.length) {
      p.push(una([
        "A partir de la observación en el aula y del intercambio entre los docentes, se identifican las siguientes barreras en el contexto escolar:",
        "Del trabajo conjunto entre la escuela del nivel y la modalidad de Educación Especial surgen estas barreras, propias del contexto y no de " + art + " estudiante:",
        "El equipo identifica las siguientes barreras del entorno escolar, sobre las que se propone intervenir:"
      ]));
      d.barreras.forEach(function (b) { p.push("• " + may(BARRERAS[b]) + "."); });
    } else {
      p.push("[Marcá las barreras que identificaron: es el punto de partida del PPI.]");
    }

    var porTipo = {};
    d.apoyos.forEach(function (a) { var x = APOYOS[a]; (porTipo[x[1]] = porTipo[x[1]] || []).push(x[0]); });

    p.push("");
    p.push("3. Recursos y apoyos específicos");
    if (porTipo["Provisión de recursos"]) {
      p.push("Se prevén los siguientes recursos y materiales en formatos accesibles: " + enumerar(porTipo["Provisión de recursos"]) + ".");
    } else {
      p.push("[Si hacen falta recursos tecnológicos, materiales adaptados o apoyos específicos, anotalos acá. Si no, indicá que por ahora no se requieren.]");
    }

    p.push("");
    p.push("4. Propuesta curricular");
    var areas = [];
    for (var i = 1; i <= 4; i++) {
      var modo = $("modo-" + i).value;
      var nom = limpio($("area-" + i).value);
      if (!nom || modo === "no") continue;
      areas.push(nom);
      var det = limpio($("det-" + i).value);
      p.push("• " + nom + ": " + una(MODOS[modo]).replace("{curso}", curso) + "." + (det ? " Propósito priorizado: " + det + "." : ""));
    }
    if (!areas.length) p.push("[Elegí al menos un área y cómo se va a trabajar.]");
    if (d.especificos.length) {
      p.push("Además de los contenidos del diseño curricular, se incorpora el trabajo sobre " + enumerar(d.especificos.map(function (e) { return ESPECIFICOS[e]; })) + ", que se realizará " + LUGAR[d.lugar] + ".");
    }
    p.push("[Sumá en cada área los contenidos concretos del período y cuándo se revisan: es lo que la supervisión mira primero.]");

    p.push("");
    p.push("5. Trabajo conjunto entre docentes");
    p.push(una([
      "El " + DOCENTE_NIVEL[d.nivel] + " anticipará las actividades al docente de apoyo a la inclusión con el tiempo necesario para adecuarlas, y ambos acordarán el diseño y la puesta en práctica de las clases.",
      "Se acuerda la presentación anticipada de las actividades de enseñanza al docente de apoyo a la inclusión y el trabajo conjunto en el diseño de las clases.",
      "Las planificaciones se compartirán con anticipación con el docente de apoyo a la inclusión, para ajustar en conjunto las actividades y los materiales."
    ]) + " [Indicá con cuánta anticipación y por qué medio.]");

    p.push("");
    p.push("6. Configuraciones de apoyo");
    if (d.apoyos.length) {
      ORDEN_TIPOS.forEach(function (t) { if (porTipo[t]) p.push("• " + t + ": " + enumerar(porTipo[t]) + "."); });
    } else {
      p.push("[Marcá los apoyos que se van a implementar.]");
    }

    p.push("");
    p.push("7. Apoyos y ajustes razonables por área");
    var ajustes = (porTipo["Asesoramiento y orientación"] || []).concat(porTipo["Provisión de recursos"] || []);
    if (areas.length && ajustes.length) {
      p.push("En " + enumerar(areas) + " se aplicarán " + enumerar(ajustes) + ".");
      p.push("[Si en algún área los ajustes son distintos, detallalo por separado. Podés armarlo como cuadro: área · apoyo · ajuste en la evaluación.]");
    } else {
      p.push("[Detallá, para cada área, qué apoyos y ajustes se aplican en los contenidos, la forma de trabajo y la evaluación.]");
    }

    p.push("");
    p.push("8. Organización del trabajo en el aula");
    if (d.organizacion.length) {
      p.push(una([
        "Se priorizan las propuestas compartidas con el grupo. La dinámica de trabajo prevé ",
        may(N) + " participa de las mismas propuestas que su grupo. Para sostener esa participación se prevé ",
        "La organización de las clases busca que aprenda junto a sus pares, con "
      ]) + enumerar(d.organizacion.map(function (o) { return ORGANIZACION[o]; })) + ".");
    } else {
      p.push("[Describí cómo aprende mejor, la dinámica del grupo y la modalidad de trabajo en el aula.]");
    }

    p.push("");
    p.push("9. Participación de la familia");
    p.push({
      mensual: "Se acuerdan encuentros mensuales con la familia para compartir avances y revisar las estrategias. La familia participa de las decisiones de este proyecto y firma su conformidad.",
      bimestral: "Se acuerdan encuentros bimestrales con la familia para compartir avances y revisar las estrategias. La familia participa de las decisiones de este proyecto y firma su conformidad.",
      trimestral: "Se acuerda un encuentro por trimestre con la familia para compartir avances y revisar las estrategias. La familia participa de las decisiones de este proyecto y firma su conformidad."
    }[d.familia]);

    p.push("");
    p.push("10. Evaluación");
    if (d.evaluacion.length) {
      p.push("Los criterios se acuerdan entre el " + DOCENTE_NIVEL[d.nivel] + " y el docente de apoyo a la inclusión, en relación con lo propuesto en este PPI. Se prevé: " + enumerar(d.evaluacion.map(function (e) { return EVALUACION[e]; })) + ".");
    } else {
      p.push("[Indicá los criterios, los instrumentos y los tiempos de evaluación acordados entre los docentes.]");
    }
    p.push("Este proyecto se revisará " + { bimestral: "cada dos meses", trimestral: "al cierre de cada trimestre", cuatrimestral: "al cierre de cada cuatrimestre" }[d.revision] + " y se ajustará según los avances.");

    p.push("");
    p.push("11. Promoción y acreditación");
    p.push(may(N) + " será calificad" + (d.genero === "a" ? "a" : "o") + " en concordancia con lo propuesto en este PPI. La promoción se define al cierre del ciclo, según la normativa de la jurisdicción. [Completá al cierre.]");

    if (d.extra) { p.push(""); p.push("Observaciones: " + may(d.extra)); }

    p.push("");
    p.push("Firmas: equipo de conducción · " + DOCENTE_NIVEL[d.nivel] + " · docente de apoyo a la inclusión · directivos de las escuelas que intervienen · supervisión · familia o responsable legal.");
    $("salida").textContent = p.join("\n");
    $("resultado").classList.remove("oculto");
    $("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function seleccionar() { var r = document.createRange(); r.selectNodeContents($("salida")); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }
  function copiar() {
    var t = $("salida").textContent;
    var ok = function () { $("copiado").textContent = "¡Copiado!"; setTimeout(function () { $("copiado").textContent = ""; }, 2500); };
    var manual = function () { seleccionar(); $("copiado").textContent = "Quedó seleccionado: mantené apretado y elegí Copiar."; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, manual);
    else manual();
  }
  function word() {
    var t = $("salida").textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").split("\n").map(function (l) { return "<p>" + (l || "&nbsp;") + "</p>"; }).join("");
    var html = "<html><head><meta charset='utf-8'></head><body style='font-family:Arial;font-size:12pt'>" + t + "</body></html>";
    var blob = new Blob(["﻿", html], { type: "application/msword" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "ppi-borrador.doc";
    document.body.appendChild(a); a.click(); a.remove();
  }
  function compartir() {
    var url = location.origin + location.pathname;
    var msg = "Te paso este generador gratis del PPI. Marcás barreras, apoyos y áreas y te arma el borrador ordenado por los ejes de la Resolución 311/16: " + url;
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  }

  // al elegir un foco, se tildan los apoyos más usados en ese caso (se pueden destildar)
  var SUGERIDOS = {
    tea: ["agenda", "anticipacion", "consignas", "ubicacion", "familia", "externos"],
    tdah: ["pausas", "consignas", "ubicacion", "tiempo", "evaluacion", "anticipacion"],
    dislexia: ["lectura", "tiempo", "evaluacion", "copia", "tecnologia", "anticipacion"],
    di: ["concreto", "consignas", "copia", "pareja", "anticipacion", "evaluacion"],
    motriz: ["espacios", "tecnologia", "tiempo", "copia", "anticipacion"],
    auditiva: ["lsa", "ubicacion", "copia", "consignas", "anticipacion"],
    visual: ["tecnologia", "ubicacion", "espacios", "lectura", "anticipacion"]
  };
  function sugerir() {
    var lista = SUGERIDOS[$("foco").value];
    if (!lista) return;
    Array.prototype.forEach.call(document.querySelectorAll('input[name="apoyo"]'), function (c) { c.checked = lista.indexOf(c.value) >= 0; });
  }
  // al cambiar el nivel, se proponen los nombres de las áreas (se pueden cambiar a mano)
  var nivelPrevio = "primario";
  function nombrarAreas() {
    var nuevo = $("nivel").value, antes = AREAS_NIVEL[nivelPrevio], ahora = AREAS_NIVEL[nuevo];
    for (var i = 1; i <= 4; i++) {
      var c = $("area-" + i);
      if (!c.value.trim() || c.value.trim() === antes[i - 1]) c.value = ahora[i - 1];
    }
    nivelPrevio = nuevo;
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (/[?&]utm_source=meta(&|$)/.test(location.search)) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="kitppi.impultienda.ar"]'), function (e) { e.href = e.href.replace("utm_source=recursos-ppi", "utm_source=meta-generador").replace("utm_medium=organico", "utm_medium=anuncio"); });
    }
    if (!$("generar")) return;
    nivelPrevio = $("nivel").value;
    $("foco").addEventListener("change", sugerir);
    $("nivel").addEventListener("change", nombrarAreas);
    $("generar").addEventListener("click", function () { semilla = 1; armar(); });
    $("otra").addEventListener("click", function () { semilla = Math.floor(Math.random() * 233280); armar(); });
    $("copiar").addEventListener("click", copiar);
    $("word").addEventListener("click", word);
    Array.prototype.forEach.call(document.querySelectorAll(".compartir"), function (b) { b.addEventListener("click", compartir); });
  });
})();
