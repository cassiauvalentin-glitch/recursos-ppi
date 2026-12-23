/* Arma el reclamo de una factura impaga. Todo corre en el navegador: no se guarda ni se envía nada. */
(function (g) {
  "use strict";
  function dia(t) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || ""); return m ? Date.UTC(+m[1], m[2] - 1, +m[3]) : NaN; }
  function ver(t) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t); return +m[3] + "/" + +m[2] + "/" + m[1]; }
  // «176.736,96», «176736,96», «176736.96» o «176736». Si no se entiende, NaN.
  function monto(t) {
    t = String(t).replace(/[$\s]/g, "");
    if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(t)) return parseFloat(t.replace(/\./g, "").replace(",", "."));
    return /^\d+([.,]\d{1,2})?$/.test(t) ? parseFloat(t.replace(",", ".")) : NaN;
  }
  function pesos(n) { var p = n.toFixed(2).split("."); return "$ " + p[0].replace(/\B(?=(\d{3})+$)/g, ".") + "," + p[1]; }
  // d: {quien: "os"|"centro", nombre, factura, periodo: "AAAA-MM", importe, presentada, plazo, firma, tono: 1|2}
  function armar(d, hoy) {
    var imp = monto(d.importe), pre = dia(d.presentada), h = dia(hoy), pz = /^(\d{1,3})(\s*d[ií]as?(\s+corridos)?)?$/i.exec(String(d.plazo).trim()), plazo = pz ? +pz[1] : 0, falta = [];
    if (!(imp > 0)) falta.push("el importe");
    if (isNaN(pre)) falta.push("la fecha en que la presentaste");
    else if (pre > h) falta.push("una fecha de presentación que no sea futura");
    if (falta.length) return { falta: falta };
    var dias = Math.round((h - pre) / 864e5), atraso = plazo ? dias - plazo : null, m = /^(\d{4})-(\d{2})$/.exec(d.periodo || "");
    var per = m ? +m[2] + "/" + m[1] : "", os = d.quien !== "centro";
    var datos = [];
    if (d.factura) datos.push("Factura: " + d.factura);
    if (per) datos.push("Período: " + per);
    datos.push("Importe pendiente: " + pesos(imp), (os ? "Presentada el: " : "Entregada el: ") + ver(d.presentada) + " (hace " + dias + (dias === 1 ? " día)" : " días)"));
    if (plazo) datos.push("Plazo de pago informado: " + plazo + " días" + (atraso > 0 ? " (vencido hace " + atraso + (atraso === 1 ? " día)" : " días)") : ""));
    var hola = "Buenos días" + (d.nombre ? ", equipo de " + d.nombre : "") + ".", t;
    if (d.tono === 2) t = hola + "\n\nReitero el pedido por un pago de prestaciones de discapacidad que sigue pendiente:\n\n" + datos.join("\n") +
      (os ? "\n\nLes pido que me informen por escrito el estado del expediente, la fecha de pago y el sector que lo tiene. Si hay un débito o una observación, necesito el detalle."
          : "\n\nLes pido que me confirmen por escrito la fecha de pago. Si dependen de una obra social, díganme cuál es, cuándo presentaron la factura y en qué estado está.");
    else t = hola + "\n\nLes escribo por un pago de prestaciones de discapacidad que todavía no recibí:\n\n" + datos.join("\n") +
      (os ? "\n\n¿Me confirman si está aprobada y la fecha prevista de pago? Si falta algún documento, avísenme cuál y lo envío."
          : "\n\n¿Me confirman la fecha de pago? Si falta algo de mi parte, avísenme y lo envío.");
    return { dias: dias, atraso: atraso, plazoMal: !!String(d.plazo).trim() && !plazo, texto: t + "\n\nGracias." + (d.firma ? "\n" + d.firma : "") };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { armar: armar, monto: monto, pesos: pesos }; return; }

  var $ = function (id) { return document.getElementById(id); };
  function hoy() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function pintar() {
    var d = {}, r; ["quien", "nombre", "factura", "periodo", "importe", "presentada", "plazo", "firma"].forEach(function (k) { d[k] = $(k).value.trim(); });
    d.tono = +$("tono").value; r = armar(d, hoy());
    $("copiar").disabled = !!r.falta; $("correo").hidden = !!r.falta;
    if (r.falta) { $("r-dias").textContent = "—"; $("r-estado").textContent = "Falta " + r.falta.join(" y ") + "."; $("mensaje").value = ""; return; }
    $("r-dias").textContent = r.dias + (r.dias === 1 ? " día" : " días");
    $("r-estado").textContent = r.plazoMal ? "En el plazo poné solo el número de días corridos." : r.atraso === null ? "Si sabés el plazo de pago, ponelo y te digo si ya venció." : r.atraso > 0 ? "El plazo venció hace " + r.atraso + (r.atraso === 1 ? " día." : " días.") : r.atraso === 0 ? "El plazo vence hoy." : "Todavía faltan " + -r.atraso + (r.atraso === -1 ? " día" : " días") + " para que venza el plazo.";
    $("mensaje").value = r.texto;
    $("correo").href = "mailto:?subject=" + encodeURIComponent("Pago pendiente" + (d.factura ? ": factura " + d.factura : "")) + "&body=" + encodeURIComponent(r.texto);
  }
  $("calc").addEventListener("input", pintar); $("calc").addEventListener("change", pintar);
  $("calc").addEventListener("submit", function (e) { e.preventDefault(); });
  $("copiar").addEventListener("click", function () {
    var b = this, listo = function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = "Copiar el mensaje"; }, 2000); };
    var aMano = function () { $("mensaje").focus(); $("mensaje").select(); if (document.execCommand("copy")) listo(); };
    if (navigator.clipboard) navigator.clipboard.writeText($("mensaje").value).then(listo, aMano); else aMano();
  });
  $("compartir").href = "https://wa.me/?text=" + encodeURIComponent("Para las que tienen facturas sin cobrar: esta página te arma gratis el reclamo de pago, sin registrarte. " + location.href.split(/[?#]/)[0]);
  pintar();
})(typeof window !== "undefined" ? window : globalThis);
