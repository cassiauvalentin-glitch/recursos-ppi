/* Arma la planilla de asistencia del mes. Todo corre en el navegador: no se guarda ni se envía nada. */
(function (g) {
  "use strict";
  // Feriados nacionales (Ley 27.399). El 20/11/2027 cae sábado y su traslado no está definido.
  var FERIADOS = { "2026-12": { 8: "Inmaculada Concepción", 25: "Navidad" }, "2027-01": { 1: "Año Nuevo" }, "2027-02": { 8: "Carnaval", 9: "Carnaval" },
    "2027-03": { 24: "Día de la Memoria", 26: "Viernes Santo" }, "2027-04": { 2: "Malvinas" }, "2027-05": { 1: "Día del Trabajador", 25: "Revolución de Mayo" },
    "2027-06": { 20: "Belgrano", 21: "Güemes" }, "2027-07": { 9: "Independencia" }, "2027-08": { 16: "San Martín" }, "2027-10": { 11: "Diversidad Cultural" },
    "2027-11": { 20: "Soberanía Nacional" }, "2027-12": { 8: "Inmaculada Concepción", 25: "Navidad" } };
  var DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  var MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  function min(t) { var m = /^(\d{1,2}):(\d{2})$/.exec(t || ""); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : NaN; }
  function hs(n) { var h = Math.floor(n / 60), m = n % 60; return h + ":" + (m < 10 ? "0" : "") + m; }
  // semana: {1: {de, a}, ...} con los días marcados; sacados: {dia: true}
  function armar(mes, semana, feriados, sacados) {
    var p = mes.split("-"), y = +p[0], m = +p[1], ult = new Date(Date.UTC(y, m, 0)).getUTCDate(), f = FERIADOS[mes] || {}, r = { filas: [], feriados: [], minutos: 0, sinHora: 0, malHora: 0, sacados: 0 };
    for (var d = 1; d <= ult; d++) {
      var w = new Date(Date.UTC(y, m - 1, d)).getUTCDay(), h = semana[w];
      if (!h) continue;
      if (f[d]) { r.feriados.push(d + "/" + m + " (" + f[d] + ")"); if (feriados) continue; }
      if (sacados && sacados[d]) { r.sacados++; continue; }
      var a = min(h.de), b = min(h.a), t = null;
      if (isNaN(a) || isNaN(b)) r.sinHora++; else if (b <= a) r.malHora++; else { t = b - a; r.minutos += t; }
      r.filas.push({ dia: d, fecha: (d < 10 ? "0" : "") + d + "/" + (m < 10 ? "0" : "") + m + "/" + y, nombre: DIAS[w], de: isNaN(a) ? "" : h.de, a: isNaN(b) ? "" : h.a, horas: t === null ? "" : hs(t) });
    }
    r.total = r.sinHora || r.malHora ? "" : hs(r.minutos); return r;
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { armar: armar, FERIADOS: FERIADOS, hs: hs }; return; }

  var $ = function (id) { return document.getElementById(id); }, sacados = {};
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  $("mes").innerHTML = Object.keys(FERIADOS).concat("2027-09").sort().map(function (k) { return '<option value="' + k + '">' + MESES[+k.slice(5) - 1] + " de " + k.slice(0, 4) + "</option>"; }).join("");
  var ya = new Date(), este = ya.getFullYear() + "-" + ("0" + (ya.getMonth() + 1)).slice(-2);
  if ([].some.call($("mes").options, function (o) { return o.value === este; })) $("mes").value = este;
  $("semana").innerHTML = [1, 2, 3, 4, 5, 6].map(function (w) {
    return '<div class="dia-s"><label><input type="checkbox" id="d' + w + '"> ' + DIAS[w] + '</label><label>de <input type="time" id="de' + w + '" aria-label="Hora de ingreso del ' + DIAS[w] + '"></label><label>a <input type="time" id="a' + w + '" aria-label="Hora de egreso del ' + DIAS[w] + '"></label></div>';
  }).join("");
  function pintar() {
    var s = {}, k = 0; [1, 2, 3, 4, 5, 6].forEach(function (w) { if ($("d" + w).checked) { s[w] = { de: $("de" + w).value, a: $("a" + w).value }; k++; } });
    var mes = $("mes").value, r = armar(mes, s, $("feriados").checked, sacados), sac = r.sacados;
    $("r-sesiones").textContent = k ? r.filas.length + (r.filas.length === 1 ? " día" : " días") + (r.total && r.filas.length ? " · " + r.total + " horas" : "") : "—";
    var av = []; if (!k) av.push("Marcá qué días de la semana vas.");
    if (r.feriados.length) av.push(($("feriados").checked ? "Saqué los feriados: " : "Ojo, hay feriados: ") + r.feriados.join(", ") + ".");
    if (r.malHora) av.push("La hora de egreso tiene que ser posterior a la de ingreso.");
    if (r.sinHora) av.push("Hay días sin horario completo: completalos acá o a mano.");
    if (mes === "2027-11") av.push("El feriado del 20 cae sábado y no está definido si se pasa a otro día: revisalo.");
    if (sac) av.push("Sacaste " + sac + (sac === 1 ? " día" : " días") + ".");
    $("r-aviso").textContent = av.join(" "); $("reponer").hidden = !sac; $("imprimir").disabled = !r.filas.length || r.malHora > 0;
    var dato = function (t, id) { return "<p><strong>" + t + ":</strong> " + (esc($(id).value.trim()) || '<span class="raya"></span>') + "</p>"; };
    var fila = function (f) { return "<tr><td>" + f.fecha + '<br> <small>' + f.nombre + '</small><br><button type="button" class="quitar no-imp" data-d="' + f.dia + '" aria-label="Sacar el ' + f.fecha + '">Sacar</button></td><td>' + f.de + "</td><td>" + f.a + "</td><td>" + f.horas + "</td><td></td><td></td></tr>"; };
    var vacia = '<tr class="solo-imp"><td>&nbsp;</td><td></td><td></td><td></td><td></td><td></td></tr>';
    $("hoja").innerHTML = "<h2>Planilla de asistencia · " + MESES[+mes.slice(5) - 1] + " de " + mes.slice(0, 4) + '</h2><div class="datos">' + dato("Prestador/a", "prestador") + dato("Prestación", "prestacion") + dato("Afiliado/a", "afiliado") + dato("DNI", "dni") + dato("Obra social o prepaga", "obra") + dato("Factura", "factura") + '</div><div class="tabla"><table><thead><tr><th>Fecha</th><th>Ingreso</th><th>Egreso</th><th>Horas</th><th>Firma profesional</th><th>Firma familiar o responsable</th></tr></thead><tbody>' +
      r.filas.map(fila).join("") + ($("extra").checked ? vacia + vacia + vacia : "") + "</tbody></table></div><p><strong>Total del mes:</strong> " + '<span class="raya"></span>' + '</p><div class="firmas"><p>Firma, aclaración y sello del profesional</p><p>Firma, aclaración, DNI y vínculo del familiar o responsable</p></div>';
  }
  $("mes").addEventListener("change", function () { sacados = {}; });
  $("semana").addEventListener("change", function (e) { // copia el primer horario a los demás días marcados que estén vacíos
    var w1 = [1, 2, 3, 4, 5, 6].filter(function (w) { return $("d" + w).checked && $("de" + w).value && $("a" + w).value; })[0];
    if (e.target.type === "checkbox" && e.target.checked && w1) { var w = e.target.id.slice(1); if (!$("de" + w).value && !$("a" + w).value) { $("de" + w).value = $("de" + w1).value; $("a" + w).value = $("a" + w1).value; } }
  });
  $("calc").addEventListener("input", pintar); $("calc").addEventListener("change", pintar);
  $("calc").addEventListener("submit", function (e) { e.preventDefault(); });
  $("hoja").addEventListener("click", function (e) { var d = e.target.getAttribute("data-d"); if (d) { sacados[d] = true; pintar(); } });
  $("reponer").addEventListener("click", function () { sacados = {}; pintar(); });
  $("imprimir").addEventListener("click", function () { window.print(); });
  $("compartir").href = "https://wa.me/?text=" + encodeURIComponent("Planillas de asistencia de cada obra social y un generador gratis que saca los feriados: " + location.href.split(/[?#]/)[0]);
  pintar();
})(typeof window !== "undefined" ? window : globalThis);
