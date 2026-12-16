/* Generador del borrador del plan de trabajo del acompañante terapéutico (AT).
   Estructura del plan de abordaje individual que pide la Res. SSSalud 1743/24 (Anexo II) para el legajo.
   Todo corre en el navegador: no se guarda ni se envía nada. También lo usa la fábrica (node) para los ejemplos. */
(function (g) {
  "use strict";

  var AMBITOS = {
    escolar: { nombre: "escolar", lugar: "en la institución educativa a la que asiste, durante la jornada escolar",
      fin: "su permanencia y participación en la jornada escolar, en articulación con el equipo docente" },
    domicilio: { nombre: "domiciliario", lugar: "en su domicilio y en el entorno cercano",
      fin: "la organización de su vida cotidiana y la convivencia en el hogar" },
    comunitario: { nombre: "comunitario", lugar: "en espacios comunitarios (traslados, salidas, actividades recreativas y trámites)",
      fin: "su participación en la comunidad con la mayor autonomía posible" },
    institucional: { nombre: "institucional", lugar: "en la institución a la que concurre (centro de día, hogar u otro dispositivo)",
      fin: "su adaptación y participación en las actividades de la institución" }
  };

  // Foco: solo sirve para proponer objetivos. El diagnóstico no se escribe salvo que se marque.
  var FOCOS = {
    general: { nombre: "general", objetivos: ["rutinas", "regulacion", "autonomia", "social", "articulacion"] },
    tea: { nombre: "trastorno del espectro autista (TEA)", objetivos: ["rutinas", "comunicacion", "regulacion", "social", "articulacion"] },
    tdah: { nombre: "trastorno por déficit de atención e hiperactividad (TDAH)", objetivos: ["atencion", "regulacion", "rutinas", "social", "articulacion"] },
    di: { nombre: "discapacidad intelectual", objetivos: ["autonomia", "comunicacion", "social", "rutinas", "articulacion"] },
    down: { nombre: "síndrome de Down", objetivos: ["autonomia", "comunicacion", "social", "movilidad", "articulacion"] },
    motriz: { nombre: "discapacidad motriz (por ejemplo, parálisis cerebral)", objetivos: ["movilidad", "autonomia", "comunicacion", "social", "articulacion"] },
    mayor: { nombre: "deterioro cognitivo en la persona mayor (por ejemplo, demencia tipo Alzheimer)", objetivos: ["orientacion", "seguridad", "autonomia", "ocio", "articulacion"] }
  };

  // Cada objetivo: [objetivo específico, estrategias por ámbito (o "todos"), indicador de seguimiento]
  var OBJETIVOS = {
    rutinas: {
      titulo: "Anticipación y rutinas",
      obj: ["Sostener rutinas previsibles y anticipar los cambios para disminuir la incertidumbre",
            "Favorecer la organización de la jornada a partir de rutinas estables y cambios anticipados"],
      est: { todos: ["uso de agenda visual o lista de pasos con imágenes o palabras clave", "anticipación verbal y visual de cada cambio de actividad o de lugar", "cierre de cada actividad con una señal acordada antes de pasar a la siguiente"],
             escolar: ["revisión de la agenda del día al llegar a la escuela, junto con el docente", "aviso previo de actos, salidas o cambios de horario"],
             domicilio: ["armado conjunto de la secuencia de la mañana y de la tarde"] },
      ind: "cantidad de cambios de actividad que transita con anticipación y sin desborde"
    },
    regulacion: {
      titulo: "Regulación emocional y conductual",
      obj: ["Acompañar la identificación de sus emociones y el uso de estrategias de regulación ante situaciones de malestar",
            "Favorecer respuestas más ajustadas frente a la frustración, con mediación del acompañante"],
      est: { todos: ["registro de las situaciones que anteceden al malestar, para anticiparlas", "ofrecimiento de un lugar y un tiempo de calma acordados con el equipo", "nombrar lo que siente y ofrecer alternativas concretas", "refuerzo de las conductas que se quieren sostener"],
             escolar: ["acuerdo con el docente sobre cuándo y dónde salir del aula si lo necesita"] },
      ind: "frecuencia e intensidad de los episodios de desregulación y tiempo de recuperación"
    },
    comunicacion: {
      titulo: "Comunicación",
      obj: ["Promover el uso de formas de comunicación funcionales para expresar necesidades, elecciones y malestar",
            "Favorecer la comunicación con su entorno, con los apoyos que indique el equipo tratante"],
      est: { todos: ["consignas cortas, de a una, con apoyo visual o gestual", "ofrecimiento de opciones para elegir", "uso de los sistemas de comunicación que trabaja con su equipo (pictogramas, tablero u otros)", "espera del tiempo de respuesta antes de repetir o reformular"] },
      ind: "situaciones en las que expresa necesidades o elecciones sin intervención directa"
    },
    social: {
      titulo: "Vínculo con pares y habilidades sociales",
      obj: ["Favorecer el vínculo con pares y la participación en juegos y actividades compartidas",
            "Acompañar la puesta en práctica de habilidades sociales en situaciones cotidianas"],
      est: { todos: ["mediación en juegos con reglas simples y turnos", "modelado de saludos, pedidos y turnos de habla", "retiro progresivo de la mediación a medida que gana autonomía"],
             escolar: ["acompañamiento en recreos con propuestas acordadas con la escuela", "trabajo en pequeños grupos con compañeros que favorecen el intercambio"],
             comunitario: ["participación en actividades del barrio o del club con apoyo"] },
      ind: "tiempo y calidad de la participación en actividades con pares"
    },
    autonomia: {
      titulo: "Autonomía en actividades de la vida diaria",
      obj: ["Promover la autonomía progresiva en actividades de la vida diaria",
            "Favorecer la independencia en el cuidado personal y en la organización de sus pertenencias"],
      est: { todos: ["división de cada tarea en pasos y retiro gradual de la ayuda", "uso de apoyos visuales para la secuencia de higiene, vestido o alimentación", "refuerzo de cada paso logrado de manera independiente"],
             escolar: ["organización de útiles, mochila y materiales al inicio y al final de la jornada"],
             domicilio: ["participación en tareas simples del hogar acordadas con la familia"] },
      ind: "pasos de cada actividad que realiza sin ayuda"
    },
    atencion: {
      titulo: "Atención y organización de tareas",
      obj: ["Acompañar la organización de las tareas y el sostenimiento de la atención en actividades acotadas",
            "Favorecer la finalización de actividades mediante la fragmentación de las tareas y pausas planificadas"],
      est: { todos: ["fragmentación de las tareas largas en partes cortas con una meta visible", "pausas activas programadas", "reducción de estímulos distractores en el espacio de trabajo", "lista de control para revisar lo hecho"],
             escolar: ["anticipación de la tarea con el docente y registro en la agenda de lo que queda pendiente"] },
      ind: "actividades iniciadas y terminadas en el tiempo acordado"
    },
    movilidad: {
      titulo: "Movilidad y desplazamientos",
      obj: ["Acompañar los desplazamientos de manera segura, promoviendo la mayor independencia posible",
            "Favorecer el uso de los apoyos para la movilidad indicados por el equipo tratante"],
      est: { todos: ["acompañamiento en traslados y transferencias según las indicaciones del kinesiólogo o terapista ocupacional", "identificación de barreras físicas del entorno y búsqueda de recorridos accesibles", "uso correcto de las ayudas técnicas indicadas"],
             escolar: ["acuerdo con la escuela sobre recorridos, ingreso y salida, y uso de espacios comunes"] },
      ind: "desplazamientos que realiza con menor nivel de ayuda"
    },
    orientacion: {
      titulo: "Orientación y estimulación cognitiva",
      obj: ["Favorecer la orientación en tiempo, espacio y persona a través de actividades cotidianas",
            "Sostener las capacidades conservadas mediante actividades significativas para la persona"],
      est: { todos: ["uso de calendario, reloj y carteles visibles", "conversaciones sobre su historia, sus intereses y sus vínculos", "actividades significativas (música, lectura, juegos de mesa, recuerdos) adaptadas a su ritmo"] },
      ind: "participación e interés en las actividades propuestas"
    },
    seguridad: {
      titulo: "Seguridad y prevención de riesgos",
      obj: ["Prevenir situaciones de riesgo en el entorno cotidiano",
            "Acompañar el cuidado de la persona en las actividades que implican riesgo"],
      est: { todos: ["identificación de riesgos del entorno junto con la familia", "supervisión de la toma de medicación según lo indicado por el médico tratante, sin administrarla salvo indicación escrita", "aviso inmediato a la familia y al equipo ante cambios en su estado"] },
      ind: "situaciones de riesgo registradas y respuesta del entorno"
    },
    ocio: {
      titulo: "Tiempo libre y participación",
      obj: ["Promover la participación en actividades recreativas y de tiempo libre de su interés",
            "Favorecer el contacto con su entorno social y comunitario"],
      est: { todos: ["armado conjunto de una agenda de actividades de su interés", "acompañamiento en salidas breves y planificadas", "registro de las actividades que le generan bienestar"] },
      ind: "actividades de tiempo libre realizadas por semana"
    },
    articulacion: {
      titulo: "Articulación con la familia y el equipo",
      obj: ["Sostener la comunicación con la familia y el equipo tratante para que las estrategias sean coherentes en todos los ámbitos",
            "Articular con la familia, el equipo tratante y las instituciones para unificar criterios de intervención"],
      est: { todos: ["registro diario de lo trabajado, disponible para la familia y el equipo", "reuniones periódicas con el equipo tratante para revisar objetivos", "devoluciones a la familia sobre avances y dificultades"],
             escolar: ["encuentros con el equipo docente y la maestra de apoyo, si la hay, para acordar intervenciones"] },
      ind: "reuniones y devoluciones realizadas en el período"
    }
  };
  var ORDEN = ["rutinas", "regulacion", "comunicacion", "atencion", "social", "autonomia", "movilidad", "orientacion", "seguridad", "ocio", "articulacion"];

  var GENERAL = [
    "Brindar acompañamiento {ambito} a {nombre}, con el fin de favorecer {fin}, en el marco de las indicaciones del equipo tratante.",
    "Acompañar a {nombre} {lugar}, para favorecer {fin} y promover su autonomía progresiva, según lo indicado por el equipo tratante."
  ];

  function enumerar(items) {
    if (items.length < 2) return items.join("");
    return items.slice(0, -1).join(", ") + " y " + items[items.length - 1];
  }
  function may(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  // d: {nombre, genero ("o"/"a"), edad, ambito, foco, verDiagnostico, objetivos[], dias, horas, desde, hasta, indica, registro ("mensual"/"semestral"), variante (0/1)}
  function armarPlan(d) {
    var v = d.variante || 0, A = AMBITOS[d.ambito] || AMBITOS.escolar, F = FOCOS[d.foco] || FOCOS.general;
    var nom = (d.nombre || "").trim() || "[nombre o iniciales]";
    var objs = (d.objetivos && d.objetivos.length ? d.objetivos : F.objetivos).filter(function (k) { return OBJETIVOS[k]; });
    objs.sort(function (a, b) { return ORDEN.indexOf(a) - ORDEN.indexOf(b); });
    var hs = Number(d.horas) || 0, dias = Number(d.dias) || 0, semana = hs * dias;
    var p = [];
    p.push("PLAN DE TRABAJO DE ACOMPAÑAMIENTO TERAPÉUTICO");
    p.push("");
    p.push("1. Datos");
    p.push("Persona acompañada: " + nom + (d.edad ? ", " + String(d.edad).trim() : "") + ".");
    p.push("DNI: [ ]. Obra social o prepaga: [ ]. N.º de afiliado: [ ]. CUD vigente hasta: [ ].");
    p.push("Acompañante terapéutico/a: [nombre y apellido], [título y n.º de matrícula o registro].");
    p.push("Profesional que indica el acompañamiento: " + ((d.indica || "").trim() || "[nombre, especialidad y matrícula]") + ".");
    p.push("Período: " + ((d.desde || "").trim() || "[desde]") + " a " + ((d.hasta || "").trim() || "[hasta]") + ".");
    p.push("");
    p.push("2. Encuadre");
    p.push("El acompañamiento se realiza " + A.lugar + ", " + (dias ? dias + (dias === 1 ? " día" : " días") + " por semana" : "[días] por semana") +
      (hs ? ", " + String(hs).replace(".", ",") + (hs === 1 ? " hora" : " horas") + " por día" : ", [horas] por día") +
      (semana ? " (" + String(semana).replace(".", ",") + " horas semanales)" : "") + ", en el horario [ ].");
    if (d.verDiagnostico && d.foco !== "general") p.push("Diagnóstico según certificado: " + F.nombre + ".");
    p.push("El plan se elabora a partir de la indicación del equipo tratante y de la evaluación inicial del acompañante, y se revisa con el equipo en cada informe.");
    p.push("");
    p.push("3. Objetivo general");
    p.push(GENERAL[v % GENERAL.length].replace("{ambito}", A.nombre).replace("{nombre}", nom).replace("{fin}", A.fin).replace("{lugar}", A.lugar));
    p.push("");
    p.push("4. Objetivos específicos y estrategias");
    objs.forEach(function (k, i) {
      var o = OBJETIVOS[k], est = (o.est.todos || []).concat(o.est[d.ambito] || []);
      p.push((i + 1) + ". " + o.obj[v % o.obj.length] + ".");
      p.push("Estrategias: " + enumerar(est) + ".");
    });
    p.push("");
    p.push("5. Articulación");
    var art = ["la familia o los responsables", "el equipo tratante"];
    if (d.ambito === "escolar") art.push("el equipo docente y de conducción de la escuela");
    if (d.ambito === "institucional") art.push("el equipo de la institución");
    p.push("Se trabaja en coordinación con " + enumerar(art) + ". Las intervenciones se acuerdan con ellos para sostener los mismos criterios en todos los ámbitos.");
    p.push("");
    p.push("6. Registro y evaluación");
    p.push("Se lleva un registro diario de cada encuentro (actividades, respuesta de la persona y situaciones significativas). " +
      "Los avances se evalúan con estos indicadores: " + enumerar(objs.map(function (k) { return OBJETIVOS[k].ind; })) + ". " +
      "Se presenta un informe " + (d.registro === "mensual" ? "mensual y uno semestral" : "semestral") + " al equipo tratante y a la obra social, según lo que esta requiera.");
    p.push("");
    p.push("7. Firmas");
    p.push("Acompañante terapéutico/a: ____________________   Coordinador/a o profesional tratante: ____________________");
    p.push("Persona acompañada o responsable: ____________________   Lugar y fecha: [ ]");
    return p.join("\n");
  }

  var API = { armarPlan: armarPlan, AMBITOS: AMBITOS, FOCOS: FOCOS, OBJETIVOS: OBJETIVOS, ORDEN: ORDEN };
  if (typeof module !== "undefined" && module.exports) { module.exports = API; return; }

  // ---------- navegador ----------
  var $ = function (id) { return document.getElementById(id); };
  var variante = 0;
  function datos() {
    return { nombre: $("nombre").value, edad: $("edad").value, ambito: $("ambito").value, foco: $("foco").value,
      verDiagnostico: $("verdx").checked, dias: $("dias").value, horas: String($("horas").value).replace(",", "."),
      desde: $("desde").value, hasta: $("hasta").value, indica: $("indica").value, registro: $("registro").value, variante: variante,
      objetivos: Array.prototype.slice.call(document.querySelectorAll('input[name="obj"]:checked')).map(function (x) { return x.value; }) };
  }
  function sugerir() {
    var f = FOCOS[$("foco").value] || FOCOS.general;
    Array.prototype.forEach.call(document.querySelectorAll('input[name="obj"]'), function (c) { c.checked = f.objetivos.indexOf(c.value) >= 0; });
  }
  function generar() {
    $("salida").textContent = armarPlan(datos());
    $("resultado").classList.remove("oculto");
    $("resultado").scrollIntoView({ behavior: "smooth" });
  }
  function copiar() {
    var t = $("salida").textContent, ok = function () { $("copiado").textContent = "¡Copiado!"; setTimeout(function () { $("copiado").textContent = ""; }, 2500); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { $("copiado").textContent = "Mantené apretado el texto y elegí Copiar."; });
  }
  function word() {
    var t = $("salida").textContent.replace(/&/g, "&amp;").replace(/</g, "&lt;").split("\n").map(function (l) { return "<p>" + (l || "&nbsp;") + "</p>"; }).join("");
    var html = '<html><head><meta charset="utf-8"></head><body style="font-family:Arial;font-size:11pt">' + t + "</body></html>";
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿", html], { type: "application/msword" }));
    a.download = "plan-de-trabajo-at.doc"; document.body.appendChild(a); a.click(); a.remove();
  }
  $("foco").addEventListener("change", sugerir);
  $("generar").addEventListener("click", generar);
  $("copiar").addEventListener("click", copiar);
  $("word").addEventListener("click", word);
  $("otra").addEventListener("click", function () { variante++; generar(); });
  Array.prototype.forEach.call(document.querySelectorAll(".compartir"), function (b) {
    b.addEventListener("click", function () {
      window.open("https://wa.me/?text=" + encodeURIComponent("Generador gratis del plan de trabajo del acompañante terapéutico, por ámbito y objetivos: " + location.href.split(/[?#]/)[0]), "_blank");
    });
  });
  var q = new URLSearchParams(location.search);
  if (q.get("foco") && FOCOS[q.get("foco")]) $("foco").value = q.get("foco");
  if (q.get("ambito") && AMBITOS[q.get("ambito")]) $("ambito").value = q.get("ambito");
  sugerir();
})(typeof window !== "undefined" ? window : globalThis);
