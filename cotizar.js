(function () {
  "use strict";
  var form = document.getElementById("cotizador");
  if (!form) return;

  var PARA = "gf.freelance.1@gmail.com";
  /* Largo máximo del enlace ya codificado: sobre esto hay programas y navegadores que cortan el texto. */
  var MAX_MAILTO = 2000, MAX_GMAIL = 6000;

  /* [clave, nombre, precio «desde» en USD, plazo, por mes]. Mismas cifras que consultoria-pymes/ y
     consultoria-empresas/: al cambiar un precio o plazo allí, cambiarlo también aquí. */
  var MES = "Se contrata por mes";
  var dias = function (n) { return n + " días hábiles desde la contratación"; };
  var TAM = {
    pymes: { nombre: "Pyme", pagina: "/consultoria-pymes/", grupos: [
      ["Paquetes", [
        ["diagnostico", "Diagnóstico de datos", "280", dias(10)],
        ["tablero-diagnostico", "Tablero + diagnóstico", "415", dias(15)],
        ["mensual", "Acompañamiento mensual", "280", MES, true]]],
      ["Un solo entregable", [
        ["limpieza", "Limpieza y orden de planillas", "140", dias(5)],
        ["tablero", "Tablero de indicadores", "140", dias(7)],
        ["pronostico", "Pronóstico simple de ventas", "405", dias(10)],
        ["automatizacion", "Automatización de reportes", "210", dias(10)]]]] },
    empresas: { nombre: "Mediana o gran empresa", pagina: "/consultoria-empresas/", grupos: [
      ["Paquetes", [
        ["fase-1", "Fase 1: descubrimiento", "805", dias(15)],
        ["fase-2", "Fase 2: piloto", "605", dias(20)],
        ["fase-3", "Fase 3: escalamiento", "1.555", dias(30)],
        ["mensual", "Bolsa mensual", "405", MES, true]]],
      ["Un solo entregable", [
        ["estrategia", "Estrategia y madurez de datos", "805", dias(15)],
        ["gobierno", "Gobierno y calidad de datos", "555", dias(15)],
        ["modelos", "Modelos predictivos", "605", dias(20)],
        ["estadistica", "Estadística, encuestas y muestreo", "520", dias(10)],
        ["bi", "BI corporativo", "485", dias(20)],
        ["mlops", "MLOps ligero y automatización", "830", dias(20)],
        ["capacitacion", "Capacitación por material escrito", "345", dias(10)]]]] }
  };
  var SIN_PRECIO = ["Sin precio publicado", [
    ["linea-encuestas", "Encuestas y estadística"],
    ["linea-bi", "BI y Power BI"],
    ["linea-ml", "Machine learning y pronóstico"],
    ["linea-automatizacion", "Automatización en Excel y Python"],
    ["traduccion", "Traducción escrita"],
    ["transcripcion", "Transcripción"],
    ["otro", "Otro o no estoy seguro"]]];

  var $ = function (id) { return document.getElementById(id); };
  var tam = $("c-tam"), serv = $("c-serv"), que = $("c-que"), cuando = $("c-cuando");
  var gmail = $("c-gmail"), mailto = $("c-mailto"), copiar = $("c-copiar"), vista = $("c-texto");

  var grupos = function () { return TAM[tam.value].grupos.concat([SIN_PRECIO]); };
  var elegido = function () {
    var hallado;
    grupos().forEach(function (g) {
      g[1].forEach(function (s) { if (s[0] === serv.value) hallado = s; });
    });
    return hallado;
  };

  var llenar = function (clave) {
    serv.textContent = "";
    grupos().forEach(function (g) {
      var og = document.createElement("optgroup");
      og.label = g[0];
      g[1].forEach(function (s) { og.appendChild(new Option(s[1], s[0])); });
      serv.appendChild(og);
    });
    serv.value = clave;
    if (serv.selectedIndex < 0) serv.selectedIndex = 0;
  };

  /* encodeURIComponent falla con medio emoji suelto */
  var limpio = function (t) {
    return t.replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|([\uD800-\uDBFF][\uDC00-\uDFFF])|[\uDC00-\uDFFF]/g,
      function (m, par) { return par || "\uFFFD"; }).replace(/\r\n?/g, "\n").trim();
  };
  var cod = function (t) { return encodeURIComponent(t.replace(/\n/g, "\r\n")); };

  var enlace = function (a, url, max) {
    var cabe = url.length <= max;
    if (cabe) { a.href = url; a.removeAttribute("aria-disabled"); }
    else { a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); }
    return cabe;
  };

  var pintar = function () {
    var s = elegido(), precio = s[2], mes = s[4];
    $("c-precio").textContent = precio ? "desde US$ " + precio + (mes ? " al mes" : "") : "Se cotiza por escrito";
    $("c-plazo").textContent = precio ? (mes ? s[3] : "Plazo: " + s[3]) : "Precio y plazo se indican en la cotización.";
    $("c-pagina").href = TAM[tam.value].pagina;

    var asunto = "Solicitud de cotización: " + s[1] + " (" + TAM[tam.value].nombre + ")";
    var cuerpo = [
      "Hola, GF Analytics:",
      "",
      "Quiero pedir una cotización.",
      "",
      "Organización: " + TAM[tam.value].nombre,
      "Servicio: " + s[1],
      precio ? "Precio publicado: desde US$ " + precio + (mes ? " al mes" : "") : "Precio publicado: se cotiza por escrito",
      precio ? "Plazo publicado: " + (mes ? "se contrata por mes" : s[3]) : null,
      "",
      "Qué necesito:",
      limpio(que.value),
      "",
      "Para cuándo:",
      limpio(cuando.value),
      ""
    ].filter(function (l) { return l !== null; }).join("\n");

    vista.value = "Para: " + PARA + "\nAsunto: " + asunto + "\n\n" + cuerpo;

    var okG = enlace(gmail, "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(PARA) +
      "&su=" + cod(asunto) + "&body=" + cod(cuerpo), MAX_GMAIL);
    var okM = enlace(mailto, "mailto:" + PARA + "?subject=" + cod(asunto) + "&body=" + cod(cuerpo), MAX_MAILTO);
    var largo = okM ? "" : "El texto es muy largo para " + (okG ? "tu programa de correo (usa Gmail web o «Copiar solicitud»)" :
      "abrirlo desde un enlace (usa «Copiar solicitud»)") + ", o acórtalo.";
    if ($("c-largo").textContent !== largo) $("c-largo").textContent = largo;
    $("c-cuenta").textContent = que.value.length + " de " + que.maxLength;
  };

  var q = new URLSearchParams(location.search);
  if (Object.prototype.hasOwnProperty.call(TAM, q.get("tam"))) tam.value = q.get("tam");
  llenar(q.get("serv"));

  tam.addEventListener("change", function () { llenar(serv.value); pintar(); });
  serv.addEventListener("change", pintar);
  que.addEventListener("input", pintar);
  cuando.addEventListener("input", pintar);
  form.addEventListener("submit", function (ev) { ev.preventDefault(); });

  var rotulo = copiar.textContent, espera;
  var avisar = function (t) {
    copiar.textContent = t;
    clearTimeout(espera);
    espera = setTimeout(function () { copiar.textContent = rotulo; }, 2500);
  };
  var aMano = function () {
    $("c-vista").open = true;
    vista.focus();
    vista.select();
    avisar("Cópialo del cuadro de abajo");
  };
  copiar.addEventListener("click", function () {
    if (!navigator.clipboard) return aMano();
    navigator.clipboard.writeText(vista.value).then(function () { avisar("Solicitud copiada"); }, aMano);
  });

  form.hidden = false;
  pintar();
  /* Al volver atrás el navegador puede restaurar lo escrito después de ejecutar esto */
  window.addEventListener("pageshow", function () { llenar(serv.value); pintar(); });
})();
