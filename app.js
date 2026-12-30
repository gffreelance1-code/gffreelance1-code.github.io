(function () {
  "use strict";
  var raiz = document.documentElement;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Revelado al hacer scroll: solo se ocultan bloques que aún no se ven; sin JS todo queda visible. */
  if (!quieto && "IntersectionObserver" in window) {
    raiz.classList.add("js");
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.remove("antes"); obs.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -6% 0px" });
    var bloques = document.querySelectorAll(".rev");
    var fuera = [].filter.call(bloques, function (b) { return b.getBoundingClientRect().top > window.innerHeight; });
    fuera.forEach(function (b) { b.classList.add("antes"); obs.observe(b); });
    window.addEventListener("beforeprint", function () {
      fuera.forEach(function (b) { b.classList.remove("antes"); });
    });
  }

  /* Lectura del gráfico de la portada */
  var instr = document.querySelector("[data-serie]");
  if (instr) {
    var d = JSON.parse(instr.getAttribute("data-serie"));
    var rango = instr.querySelector("input[type=range]");
    var graf = instr.querySelector(".grafico");
    var cursor = graf.querySelector(".cursor");
    var punto = graf.querySelector(".punto");
    var valor = instr.querySelector("[data-valor]");
    var fecha = instr.querySelector("[data-fecha]");
    var detalle = instr.querySelector("[data-detalle]");
    var meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    var miles = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
    var n = d.h.length;
    var total = n + d.f.length;
    var pintar = function (i) {
      var esPron = i >= n;
      var v = esPron ? d.f[i - n][0] : d.h[i];
      var x = 100 * i / (total - 1);
      var y = 100 * (d.max - v) / (d.max - d.min);
      var cuando = meses[i % 12] + " " + (2012 + Math.floor(i / 12));
      cursor.style.left = punto.style.left = x + "%";
      punto.style.top = y + "%";
      punto.classList.toggle("pron", esPron);
      valor.textContent = miles(v);
      fecha.textContent = cuando + (esPron ? " · pronóstico" : " · observado");
      detalle.textContent = esPron ? "80 %: " + miles(d.f[i - n][1]) + " a " + miles(d.f[i - n][2]) : "autos nuevos";
      rango.value = i;
      rango.setAttribute("aria-valuetext", cuando + ", " + (esPron ? "pronóstico " : "") + miles(v) + " autos");
    };
    rango.addEventListener("input", function () { pintar(+rango.value); });
    graf.addEventListener("pointermove", function (ev) {
      var r = graf.getBoundingClientRect();
      var i = Math.round((ev.clientX - r.left) / r.width * (total - 1));
      pintar(Math.max(0, Math.min(total - 1, i)));
    });
  }

  /* Copiar el correo */
  if (navigator.clipboard) {
    [].forEach.call(document.querySelectorAll("[data-copiar]"), function (boton) {
      var texto = boton.textContent;
      boton.hidden = false;
      boton.addEventListener("click", function () {
        navigator.clipboard.writeText(boton.getAttribute("data-copiar")).then(function () {
          boton.textContent = "Correo copiado";
          setTimeout(function () { boton.textContent = texto; }, 2200);
        });
      });
    });
  }
})();
