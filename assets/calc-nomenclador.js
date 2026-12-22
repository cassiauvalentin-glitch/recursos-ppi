/* Calculadora del nomenclador: cuánto facturar y la diferencia con el valor anterior.
   Todo corre en el navegador. Los valores salen de nomenclador-completo.json (los mete armar-sitio.py). */
(function (g) {
  "use strict";
  function red(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  // «21», «7,5», «7.5», «1.250» o «1.250,5». Si no se entiende, NaN.
  function leer(t) {
    t = String(t).trim();
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) return parseFloat(t.replace(/\./g, "").replace(",", "."));
    return /^\d+([.,]\d{1,2})?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN;
  }
  // El valor unitario se redondea a centavos antes de multiplicar, como sale en la factura.
  function calcular(fila, cantidad, patagonia, suplemento) {
    var z = patagonia ? 1 + suplemento / 100 : 1, ahora = red(fila[2] * z), antes = red(fila[1] * z);
    return { unitario: ahora, unitarioAntes: antes, total: red(ahora * cantidad), antes: red(antes * cantidad), diferencia: red(red(ahora * cantidad) - red(antes * cantidad)) };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { calcular: calcular, leer: leer }; return; }

  var N = g.NOMENCLADOR_COMPLETO, $ = function (id) { return document.getElementById(id); };
  var filas = N.unica.filter(function (f) { return f[3]; });
  var p = function (n) { return "$\u00a0" + n.toLocaleString("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  $("prestacion").innerHTML = filas.map(function (f, i) { return '<option value="' + i + '"' + (/^Prestación de apoyo/.test(f[0]) ? " selected" : "") + ">" + f[0] + "</option>"; }).join("");
  var MODULO = "personas";  // los módulos se pagan por mes y por persona
  $("prestacion").addEventListener("change", function () { $("cantidad").value = filas[+this.value][3] === MODULO ? "1" : filas[+this.value][3] === "semanas" ? "4" : "8"; });
  function pintar() {
    var f = filas[+$("prestacion").value], c = leer($("cantidad").value);
    $("unidad").textContent = f[3] === MODULO ? "Cantidad de personas a las que les das este módulo" : "Cantidad de " + f[3] + " en el mes";
    if (!(c > 0 && c <= 20000)) { $("r-total").textContent = "—"; $("r-detalle").innerHTML = ""; $("r-aviso").textContent = "Poné la cantidad de " + f[3] + " en números."; return; }
    var r = calcular(f, c, $("pat").checked, N.patagonia);
    $("r-total").textContent = p(r.total);
    $("r-detalle").innerHTML = [["Valor unitario de " + N.mes, p(r.unitario)], ["Valor unitario de " + N.mes_anterior, p(r.unitarioAntes)],
      ["Con el valor de " + N.mes_anterior + " daba", p(r.antes)], ["Diferencia", p(r.diferencia)]].map(function (x) { return "<tr><td>" + x[0] + "</td><td>" + x[1] + "</td></tr>"; }).join("");
    $("r-aviso").textContent = "Si ya facturaste " + N.mes + " con el valor anterior, te faltan " + p(r.diferencia) + ".";
  }
  $("calc").addEventListener("input", pintar);
  $("calc").addEventListener("change", pintar);
  $("calc").addEventListener("submit", function (ev) { ev.preventDefault(); });
  $("compartir").href = "https://wa.me/?text=" + encodeURIComponent("Nomenclador de discapacidad de " + N.mes + ", con calculadora para saber cuánto facturar: " + location.href.split(/[?#]/)[0]);
  pintar();
})(typeof window !== "undefined" ? window : globalThis);
