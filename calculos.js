/* Calculadoras de GF Analytics: funciones puras (se prueban con Node, ver _build/) y enlace con el formulario. */
(function () {
  "use strict";
  var Z = { "90": 1.6448536269514722, "95": 1.959963984540054, "99": 2.5758293035489004 };

  /* n para una proporción; N = 0 significa población desconocida o muy grande. Proporciones en tanto por uno. */
  function tamano(conf, e, p, N, respuesta) {
    var z = Z[conf], n0 = z * z * p * (1 - p) / (e * e);
    var n = Math.ceil((N ? n0 / (1 + (n0 - 1) / N) : n0) - 1e-9);
    if (N) n = Math.min(n, N);
    var inv = Math.ceil(n / respuesta - 1e-9);
    return { n: n, invitaciones: inv, alcanza: !N || inv <= N };
  }

  function margen(conf, n, p, N) {
    var cpf = N ? Math.sqrt((N - n) / (N - 1)) : 1;
    return Z[conf] * Math.sqrt(p * (1 - p) / n) * cpf;
  }

  function nps(conf, prom, pas, det) {
    var n = prom + pas + det, p = prom / n, d = det / n, v = p - d;
    var me = Z[conf] * Math.sqrt(Math.max(0, p + d - v * v) / n);
    return { n: n, nps: 100 * v, me: 100 * me, inf: 100 * Math.max(-1, v - me), sup: 100 * Math.min(1, v + me) };
  }

  if (typeof module !== "undefined") { module.exports = { tamano: tamano, margen: margen, nps: nps }; return; }

  var num = function (v, dec) { return v.toLocaleString("es-CL", { maximumFractionDigits: dec || 0, minimumFractionDigits: dec || 0 }); };
  var leer = function (f, nombre) { var v = f.elements[nombre].value; return v === "" ? null : Number(v); };
  var entero = function (x) { return x !== null && Number.isInteger(x) && x >= 0; };

  var calculos = {
    tamano: function (f) {
      var e = leer(f, "e"), p = leer(f, "p"), N = leer(f, "N"), r = leer(f, "r");
      if (N !== null && !(entero(N) && N >= 2)) return "La población debe ser un número entero de 2 o más, o quedar vacía.";
      var x = tamano(f.elements.conf.value, e / 100, p / 100, N || 0, r / 100);
      var t = "<b>" + num(x.n) + "</b> respuestas completas. Con una tasa de respuesta de " + num(r, r % 1 ? 1 : 0) + " %, hay que invitar a <b>" + num(x.invitaciones) + "</b> personas.";
      if (!x.alcanza) t += " <strong>La población no alcanza:</strong> aun invitando a todos no se llega a ese número con esa tasa. Hay que mejorar la respuesta o aceptar un margen mayor.";
      return t;
    },
    margen: function (f) {
      var n = leer(f, "n"), p = leer(f, "p"), N = leer(f, "N");
      if (!(entero(n) && n >= 1)) return "n debe ser un número entero de 1 o más.";
      if (N !== null && !(entero(N) && N >= 2 && N >= n)) return "La población debe ser un entero mayor o igual que n, o quedar vacía.";
      var me = margen(f.elements.conf.value, n, p / 100, N || 0);
      return "Margen de error de <b>±" + num(100 * me, 2) + "</b> puntos porcentuales." + (n < 30 ? " Con menos de 30 casos esta aproximación es poco fiable." : "");
    },
    nps: function (f) {
      var a = leer(f, "prom"), b = leer(f, "pas"), c = leer(f, "det");
      if (!(entero(a) && entero(b) && entero(c)) || a + b + c === 0) return "Ingresa los tres conteos como números enteros (pueden ser cero, pero no los tres a la vez).";
      var x = nps(f.elements.conf.value, a, b, c);
      var t = "NPS de <b>" + num(x.nps, 1) + "</b> con " + num(x.n) + " respuestas.";
      if (x.me === 0) return t + " Todas las respuestas puntúan igual: esta fórmula no puede estimar el error.";
      t += " Margen de error ±" + num(x.me, 1) + " puntos; intervalo de <b>" + num(x.inf, 1) + " a " + num(x.sup, 1) + "</b>.";
      if (x.n < 30 || a < 5 || c < 5) t += " <strong>Pocos casos:</strong> toma el intervalo solo como orientación.";
      return t;
    }
  };

  [].forEach.call(document.querySelectorAll("form[data-calculo]"), function (f) {
    var salida = f.querySelector("output");
    var calcular = function () {
      salida.innerHTML = f.checkValidity() ? calculos[f.getAttribute("data-calculo")](f) : "Revisa los campos: hay valores vacíos o fuera de rango.";
    };
    f.addEventListener("input", calcular);
    f.addEventListener("submit", function (ev) { ev.preventDefault(); calcular(); });
    f.hidden = false;
    calcular();
  });
})();
