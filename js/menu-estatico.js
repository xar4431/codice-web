// Menú móvil de las páginas estáticas (casos y campañas). La app usa app.js; estas páginas usan esto.
(function () {
  var b = document.getElementById("boton-menu"), m = document.getElementById("menu");
  if (!b || !m) return;
  b.addEventListener("click", function () {
    var abierto = m.classList.toggle("abierto");
    b.setAttribute("aria-expanded", String(abierto));
  });
})();
