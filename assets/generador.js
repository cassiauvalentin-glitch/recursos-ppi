/* Generador de informe de cierre del PPI. Todo corre en el navegador: no se guarda ni se envía nada. */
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
    return items.slice(0, -1).join(", ") + " y " + items[items.length - 1];
  }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  var BARRERAS = {
    fisicas: "barreras de acceso físico (desplazamientos, ubicación en el aula y uso de los espacios comunes)",
    comunicacion: "barreras de la comunicación (comprensión de consignas orales y escritas, y expresión de lo aprendido)",
    didacticas: "barreras didácticas (formatos de las actividades, tiempos de resolución y modos de evaluación)",
    actitudinales: "barreras sociales y actitudinales (vínculos con pares y conocimiento del grupo sobre los apoyos)"
  };

  // apoyo: [texto, tipo de configuración según el Anexo III de la Res. CFE 311/16]
  var APOYOS = {
    anticipacion: ["anticipación de las actividades al docente de apoyo a la inclusión para su adecuación previa", "Cooperación y acción coordinada"],
    consignas: ["consignas breves, dadas por partes y en forma personalizada", "Asesoramiento y orientación"],
    copia: ["copia impresa de lo que hay que realizar, en lugar del copiado del pizarrón", "Provisión de recursos"],
    tiempo: ["tiempo adicional para resolver actividades y evaluaciones", "Asesoramiento y orientación"],
    evaluacion: ["evaluaciones con formato adecuado (oral, con apoyo visual o con menor cantidad de ítems por hoja)", "Asesoramiento y orientación"],
    ubicacion: ["ubicación en el aula que favorece la atención y la participación", "Asesoramiento y orientación"],
    pares: ["trabajo cooperativo y tutoría entre pares", "Cooperación y acción coordinada"],
    pareja: ["planificación en pareja pedagógica entre el docente de grado y el docente de Educación Especial", "Cooperación y acción coordinada"],
    concreto: ["material concreto y manipulable para los contenidos de Matemática", "Provisión de recursos"],
    agenda: ["agenda visual y anticipación de rutinas y cambios", "Provisión de recursos"],
    pausas: ["pausas activas y fragmentación de las tareas largas", "Asesoramiento y orientación"],
    lectura: ["lectura en voz alta de consignas y textos por parte del docente", "Asesoramiento y orientación"],
    tecnologia: ["recursos tecnológicos (tablet, lector de pantalla, ampliación de textos u otros)", "Provisión de recursos"],
    lsa: ["intermediación en Lengua de Señas Argentina", "Cooperación y acción coordinada"],
    espacios: ["adecuación de espacios y recorridos para el desplazamiento autónomo", "Provisión de recursos"],
    familia: ["encuentros periódicos con la familia para acordar metas y estrategias", "Seguimiento"],
    externos: ["articulación con los profesionales externos que acompañan su trayectoria", "Cooperación y acción coordinada"]
  };

  var NIVELES = {
    logrado: [
      "alcanzó los propósitos previstos en su PPI para {area}",
      "logró los aprendizajes priorizados en {area}",
      "consolidó los contenidos propuestos en {area} según lo acordado en su PPI"
    ],
    proceso: [
      "se encuentra en proceso de apropiación de los contenidos priorizados en {area}",
      "muestra avances sostenidos en {area}, aunque algunos aprendizajes requieren continuidad",
      "avanzó en {area} y continúa en proceso de consolidación de los contenidos propuestos"
    ],
    apoyo: [
      "realiza las actividades de {area} con la mediación del adulto y los apoyos previstos",
      "resuelve las propuestas de {area} cuando cuenta con los apoyos y ajustes acordados",
      "participa de las actividades de {area} con acompañamiento, lo que se sugiere sostener"
    ]
  };

  var NIVELES_PERSONALES = {
    social: {
      logrado: ["se vincula con sus pares de manera positiva y participa de los juegos y trabajos grupales", "logró integrarse al grupo y sostiene vínculos de compañerismo"],
      proceso: ["avanza en la construcción de vínculos con sus pares, especialmente en grupos pequeños", "muestra avances en la interacción con sus compañeros, que conviene seguir acompañando"],
      apoyo: ["participa de las propuestas grupales con la mediación del adulto", "se integra a las actividades con pares cuando cuenta con acompañamiento y consignas claras"]
    },
    autonomia: {
      logrado: ["organiza sus materiales y resuelve las tareas con autonomía", "alcanzó un buen nivel de autonomía en la organización de su trabajo"],
      proceso: ["avanza en la organización de sus materiales y tareas, con recordatorios puntuales", "muestra progresos en su autonomía, que se sugiere seguir fortaleciendo"],
      apoyo: ["organiza su trabajo con la guía del adulto y apoyos visuales", "resuelve las rutinas escolares con acompañamiento, que se propone ir retirando de manera progresiva"]
    }
  };

  var AREAS = {
    lengua: "Prácticas del Lenguaje",
    mate: "Matemática",
    ciencias: "Ciencias Sociales y Naturales",
    social: "la convivencia y el vínculo con sus pares",
    autonomia: "la autonomía en la organización de sus tareas"
  };

  var PROXIMO = {
    sostener: "sostener las configuraciones de apoyo que resultaron favorables durante este ciclo",
    revisar: "revisar el PPI al inicio del próximo ciclo y en cada cierre de trimestre, junto con la familia",
    autonomia: "fortalecer progresivamente la autonomía en la organización y resolución de las tareas",
    pase: "anticipar el pase de grado o de nivel con encuentros de articulación entre docentes",
    externos: "continuar la articulación con los profesionales externos que acompañan su trayectoria",
    evaluacion: "mantener criterios e instrumentos de evaluación acordes a lo propuesto en el PPI"
  };

  function datos() {
    var g = $("genero").value; // a / o
    var nombre = ($("nombre").value || "").trim() || (g === "a" ? "la estudiante" : "el estudiante");
    return {
      g: g,
      nombre: nombre,
      nivel: $("nivel").value,
      curso: ($("curso").value || "").trim(),
      anio: ($("anio").value || "").trim() || "2026",
      foco: $("foco").value,
      barreras: marcados("barrera"),
      apoyos: marcados("apoyo"),
      familia: $("familia").value,
      proximo: marcados("proximo"),
      extra: ($("extra").value || "").trim()
    };
  }

  function armar() {
    var d = datos();
    var N = d.nombre;
    var curso = d.curso ? " (" + d.curso + ")" : "";
    var p = [];

    p.push("INFORME DE CIERRE DEL PROYECTO PEDAGÓGICO INDIVIDUAL PARA LA INCLUSIÓN (PPI) — CICLO LECTIVO " + d.anio);
    p.push("");
    p.push("1. Presentación");
    p.push(una([
      "El presente informe da cuenta de la trayectoria escolar de " + N + " durante el ciclo lectivo " + d.anio + ", en el nivel " + d.nivel + curso + ", en el marco del PPI elaborado según la Resolución CFE N.º 311/16.",
      "Se presenta a continuación el informe de cierre del ciclo lectivo " + d.anio + " correspondiente a " + N + ", que cursa el nivel " + d.nivel + curso + ", elaborado en función de lo acordado en su Proyecto Pedagógico Individual para la Inclusión (Res. CFE N.º 311/16)."
    ]) + " " + una([
      "Fue elaborado de manera conjunta entre el equipo docente del nivel y la Modalidad de Educación Especial, desde el modelo social de la discapacidad.",
      "Fue redactado en forma conjunta por los equipos educativos intervinientes, poniendo el foco en las barreras del contexto y en los apoyos brindados."
    ]));

    p.push("");
    p.push("2. Barreras identificadas");
    if (d.barreras.length) {
      p.push(una(["Durante el ciclo se identificaron ", "A lo largo del año se trabajó sobre "]) + enumerar(d.barreras.map(function (b) { return BARRERAS[b]; })) + ".");
    } else {
      p.push("[Completá qué barreras para el aprendizaje y la participación se identificaron en el contexto escolar.]");
    }

    p.push("");
    p.push("3. Configuraciones de apoyo y ajustes razonables implementados");
    if (d.apoyos.length) {
      var porTipo = {};
      d.apoyos.forEach(function (a) { var t = APOYOS[a][1]; (porTipo[t] = porTipo[t] || []).push(APOYOS[a][0]); });
      p.push(una([
        "Para reducir esas barreras se implementaron las siguientes configuraciones de apoyo:",
        "En respuesta a lo anterior, se pusieron en práctica estas configuraciones de apoyo y ajustes razonables:"
      ]));
      Object.keys(porTipo).forEach(function (t) { p.push("• " + t + ": " + enumerar(porTipo[t]) + "."); });
      p.push(una([
        "Estos apoyos resultaron favorables para la presencia, el aprendizaje y la participación de " + N + " en las propuestas del grupo.",
        "En términos generales, los ajustes permitieron que " + N + " participara de las mismas propuestas que su grupo, con las adecuaciones necesarias."
      ]));
    } else {
      p.push("[Completá qué apoyos y ajustes razonables se implementaron y en qué áreas.]");
    }

    p.push("");
    p.push("4. Logros y avances por área");
    var hayArea = false;
    Object.keys(AREAS).forEach(function (k) {
      var nivel = $("area-" + k).value;
      if (!nivel || nivel === "no") return;
      hayArea = true;
      var banco = (k === "social" || k === "autonomia") ? NIVELES_PERSONALES[k][nivel] : NIVELES[nivel];
      var frase = una(banco).replace("{area}", AREAS[k]);
      var det = ($("det-" + k).value || "").trim();
      p.push("• " + may(AREAS[k].replace(/^la /, "")) + ": " + N + " " + frase + "." + (det ? " " + may(det.replace(/\.$/, "")) + "." : ""));
    });
    if (!hayArea) p.push("[Elegí el nivel de logro de cada área para que aparezca acá.]");

    p.push("");
    p.push("5. Participación de la familia");
    p.push({
      sostenida: una(["La familia acompañó el proceso de manera sostenida, participó de los encuentros de seguimiento y sostuvo en el hogar los acuerdos pedagógicos.", "Se destaca el compromiso de la familia, que participó de las reuniones y acompañó los acuerdos establecidos en el PPI."]),
      ocasional: una(["La familia participó de algunos encuentros de seguimiento; se sugiere sostener una comunicación periódica durante el próximo ciclo.", "Hubo instancias de intercambio con la familia; se propone fortalecer la frecuencia de los encuentros el año próximo."]),
      fortalecer: una(["Se propone fortalecer el vínculo con la familia para acordar metas y responsabilidades compartidas, tal como prevé la normativa.", "Se sugiere generar nuevas instancias de encuentro con la familia para construir acuerdos sobre la trayectoria escolar."])
    }[d.familia]);

    p.push("");
    p.push("6. Sugerencias para el próximo ciclo");
    if (d.proximo.length) {
      p.push("Para el próximo ciclo lectivo se sugiere " + enumerar(d.proximo.map(function (x) { return PROXIMO[x]; })) + ".");
    } else {
      p.push("[Elegí las sugerencias para el próximo ciclo.]");
    }
    if (d.extra) { p.push(""); p.push("Observaciones: " + may(d.extra)); }

    p.push("");
    p.push("Firmas: docente de grado/profesor/a · docente de apoyo a la inclusión · equipo de conducción · familia o responsable legal.");
    $("salida").textContent = p.join("\n");
    $("resultado").classList.remove("oculto");
    $("resultado").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function copiar() {
    var t = $("salida").textContent;
    var ok = function () { $("copiado").textContent = "¡Copiado!"; setTimeout(function () { $("copiado").textContent = ""; }, 2500); };
    var manual = function () { seleccionar(); $("copiado").textContent = "Quedó seleccionado: mantené apretado y elegí Copiar."; };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, manual);
    else manual();
  }
  function seleccionar() { var r = document.createRange(); r.selectNodeContents($("salida")); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); }

  function word() {
    var t = $("salida").textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").split("\n").map(function (l) { return "<p>" + (l || "&nbsp;") + "</p>"; }).join("");
    var html = "<html><head><meta charset='utf-8'></head><body style='font-family:Arial;font-size:12pt'>" + t + "</body></html>";
    var blob = new Blob(["﻿", html], { type: "application/msword" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "informe-de-cierre-ppi.doc";
    document.body.appendChild(a); a.click(); a.remove();
  }

  function compartir() {
    var url = location.origin + location.pathname;
    var msg = "Te paso este generador gratis del informe de cierre del PPI. Elegís apoyos y logros y te arma el borrador formal para copiar: " + url;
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

  document.addEventListener("DOMContentLoaded", function () {
    // Si la visita llegó desde un anuncio, los enlaces al Kit lo dicen (utm_medium=anuncio). Solo cambia el enlace: no se guarda ni se envía nada.
    if (/[?&]utm_source=meta(&|$)/.test(location.search)) {
      Array.prototype.forEach.call(document.querySelectorAll('a[href*="kitppi.impultienda.ar"]'), function (e) { e.href = e.href.replace("utm_source=recursos-ppi", "utm_source=meta-generador").replace("utm_medium=organico", "utm_medium=anuncio"); });
    }
    if (!$("generar")) return;
    $("foco").addEventListener("change", sugerir);
    $("generar").addEventListener("click", function () { semilla = 1; armar(); });
    $("otra").addEventListener("click", function () { semilla = Math.floor(Math.random() * 233280); armar(); });
    $("copiar").addEventListener("click", copiar);
    $("word").addEventListener("click", word);
    Array.prototype.forEach.call(document.querySelectorAll(".compartir"), function (b) { b.addEventListener("click", compartir); });
  });
})();
