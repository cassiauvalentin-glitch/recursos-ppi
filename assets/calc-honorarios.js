/* Calculadora de honorarios de maestra integradora. Todo corre en el navegador: no guarda ni envía nada.
   Los valores salen de datos-nomenclador.json (los mete armar-sitio.py en window.NOMENCLADOR). */
(function (g) {
  "use strict";
  var SEMANAS = 52 / 12;

  // Números escritos a mano: «9.000», «9,000», «9000,50», «7,5». Si no se entiende, devuelve NaN.
  function leer(t) {
    t = String(t).replace(/[\s$]/g, "");
    if (/^\d{1,3}([.,]\d{3})+([.,]\d{1,2})?$/.test(t)) {
      var m = t.match(/^(.*\d{3})(?:[.,](\d{1,2}))?$/);
      return parseFloat(m[1].replace(/[.,]/g, "") + "." + (m[2] || 0));
    }
    return /^\d+([.,]\d{1,2})?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN;
  }

  function calcular(e, D) {
    var horasMes = e.horas * SEMANAS, zona = e.patagonia ? 1 + D.patagonia / 100 : 1;
    var valorHora = D.maestro_hora * zona;
    var porAlumno = e.modo === "modulo" ? D.maestro_modulo * zona : (e.modo === "hora" ? valorHora : e.tarifa) * horasMes;
    var bruto = porAlumno * e.alumnos, anual = bruto * e.meses + e.otros, cat = null, cuota = 0;
    if (e.monotributo) {
      for (var i = 0; i < D.monotributo.length; i++) {
        var f = D.monotributo[i];
        if (anual <= f[1]) { cat = f[0]; cuota = e.aporta ? f[3] : f[2]; break; }
      }
    }
    // El monotributo se paga los 12 meses, aunque se trabaje 10: se reparte entre los meses de trabajo.
    var descuento = cuota * 12 / e.meses, excede = e.monotributo && !cat, total = horasMes * e.alumnos;
    return { bruto: bruto, horasMes: total, anual: anual, categoria: cat, cuota: cuota, descuento: descuento,
      excede: excede, neto: excede ? null : bruto - descuento, porHora: bruto / total,
      porHoraNeto: excede ? null : (bruto - descuento) / total, valorHora: valorHora, comoHora: valorHora * total };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { calcular: calcular, leer: leer }; return; }

  var D = g.NOMENCLADOR, $ = function (id) { return document.getElementById(id); };
  var p = function (n) { return "$ " + Math.round(n).toLocaleString("es-AR"); };
  function campo(id, min, max, entero) {
    var v = leer($(id).value);
    return v >= min && v <= max && (!entero || v % 1 === 0) ? v : null;
  }
  function vacio(msg) { $("r-neto").textContent = "—"; $("r-detalle").innerHTML = ""; $("r-aviso").textContent = msg; }

  function pintar() {
    var modo = $("modo").value, mono = $("mono").checked;
    $("campo-tarifa").classList.toggle("oculto", modo !== "propio");
    $("campo-otros").classList.toggle("oculto", !mono);
    $("campo-aporta").classList.toggle("oculto", !mono);
    var horas = campo("horas", 0.5, 40), alumnos = campo("alumnos", 1, 10, true), meses = campo("meses", 1, 12, true);
    var tarifa = modo === "propio" ? campo("tarifa", 1000, 200000) : 0;
    var otros = mono && $("otros").value.trim() ? leer($("otros").value) : 0;
    if (tarifa === null) return vacio($("tarifa").value.trim() ? "Revisá la tarifa: escribila en números, por ejemplo 9.000." : "Poné cuánto te pagan la hora para ver el resultado.");
    if (horas === null) return vacio("Poné las horas por semana con cada alumno: entre 0,5 y 40.");
    if (alumnos === null) return vacio("Poné la cantidad de alumnos: entre 1 y 10.");
    if (meses === null) return vacio("Poné los meses que trabajás en el año: entre 1 y 12.");
    if (!isFinite(otros)) return vacio("Revisá los otros ingresos: escribilos en números, por ejemplo 2.500.000.");
    var r = calcular({ modo: modo, horas: horas, alumnos: alumnos, meses: meses, tarifa: tarifa, otros: otros,
      patagonia: $("pat").checked, monotributo: mono, aporta: $("aporta").checked }, D);

    $("r-titulo").textContent = r.excede || !mono ? "Facturás por mes de trabajo" : "Te queda por mes de trabajo";
    $("r-neto").textContent = p(r.excede ? r.bruto : r.neto);
    var f = [["Facturás por mes", p(r.bruto)], ["Horas por mes", r.horasMes.toLocaleString("es-AR", { maximumFractionDigits: 1 })]];
    if (r.categoria) f.push(["Monotributo, categoría " + r.categoria + " (estimada): 12 cuotas de " + p(r.cuota) + (meses < 12 ? ", repartidas en " + meses + (meses === 1 ? " mes" : " meses") : ""), "− " + p(r.descuento)]);
    f.push(r.excede || !mono ? ["Facturás por hora trabajada", p(r.porHora)] : ["Te queda por hora trabajada", p(r.porHoraNeto)]);
    $("r-detalle").innerHTML = f.map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td></tr>"; }).join("");

    var a = [];
    if (r.excede) a.push("Con ese ingreso anual pasás el tope del monotributo: hablalo con una contadora.");
    else if (r.neto < 0) a.push("Con esos números, el monotributo se lleva más de lo que facturás.");
    if (modo === "modulo" && horas < 8) {
      a.push("Ojo: hay obras sociales que piden 8 horas semanales o más para pagar el módulo completo. Si te reconocen por hora, facturarías " + p(r.comoHora) + " por mes.");
    } else if (modo === "modulo") {
      var d1 = Math.round((1 - r.porHora / r.valorHora) * 100);
      a.push("Con estas horas, cada hora del módulo te rinde " + p(r.porHora) + ": " + d1 + " % menos que el valor hora del nomenclador.");
      if (horas < 20) a.push("Confirmá cuántas horas exige tu obra social: algunas piden 20 por semana.");
    } else if (modo === "hora" && horas >= 6) {
      a.push("Con " + horas.toLocaleString("es-AR") + " horas por semana, preguntá si la obra social te autoriza por hora o por módulo: el monto cambia mucho.");
    } else if (modo === "propio") {
      var d = Math.round((tarifa / r.valorHora - 1) * 100);
      a.push(d === 0 ? "Cobrás casi lo mismo que la hora del nomenclador (" + p(r.valorHora) + ")."
        : "Cobrás " + Math.abs(d) + " % " + (d < 0 ? "menos" : "más") + " que la hora del nomenclador (" + p(r.valorHora) + ").");
    }
    $("r-aviso").textContent = a.join(" ");
  }
  $("calc").addEventListener("input", pintar);
  $("calc").addEventListener("change", pintar);
  $("calc").addEventListener("submit", function (ev) { ev.preventDefault(); });
  $("compartir").href = "https://wa.me/?text=" + encodeURIComponent("Calculadora de cuánto cobra una maestra integradora por hora y por módulo, con los valores del nomenclador: " + location.href.split(/[?#]/)[0]);
  pintar();
})(typeof window !== "undefined" ? window : globalThis);
