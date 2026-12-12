// anti-clickjacking: si alguien mete esta web dentro de un iframe suyo, me salgo de él;
// y si no puedo salir (iframe de otro dominio), escondo la pagina. GitHub Pages no deja poner
// la cabecera X-Frame-Options, asi que lo hago aqui en el <head>, que carga antes de pintar nada.
if (window.top !== window.self) {
  try { window.top.location = window.self.location.href; }
  catch (e) { document.documentElement.style.display = "none"; }
}
// modo claro / oscuro. Carga en el <head> antes de pintar la pagina pa' que no parpadee
// la primera vez sigue el tema del equipo: si el movil/pc esta en oscuro, la web sale oscura;
// si esta en claro, sale clara. Si el usuario lo cambia a mano, eso manda y se guarda en ese navegador
(function () {
  var CLAVE = "codice.tema";
  var raiz = document.documentElement;

  function guardado() {
    try { var v = localStorage.getItem(CLAVE); return v === "claro" || v === "oscuro" ? v : null; } catch (e) { return null; }
  }

  // lo que tiene puesto el equipo (movil/pc). Si no se puede saber, oscuro
  var mq = null;
  try { mq = window.matchMedia("(prefers-color-scheme: light)"); } catch (e) { mq = null; }
  function delSistema() { return mq && mq.matches ? "claro" : "oscuro"; }

  function aplicar(tema) {
    if (tema === "claro") raiz.setAttribute("data-tema", "claro"); else raiz.removeAttribute("data-tema");
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", tema === "claro" ? "#F3F6FA" : "#0B0F17");
    var boton = document.getElementById("boton-tema");
    if (boton) {
      var texto = tema === "claro" ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
      boton.setAttribute("aria-label", texto);
      boton.setAttribute("title", texto);
    }
  }
  function actual() { return raiz.getAttribute("data-tema") === "claro" ? "claro" : "oscuro"; }

  function cambiar() {
    var nuevo = actual() === "claro" ? "oscuro" : "claro";
    try { localStorage.setItem(CLAVE, nuevo); } catch (e) { /* sin almacenamiento: dura solo esta visita */ }
    aplicar(nuevo);
  }

  aplicar(guardado() || delSistema());

  // si el usuario no eligio tema a mano, que la web siga los cambios del equipo en vivo
  if (mq) {
    var alCambiarSistema = function () { if (!guardado()) aplicar(delSistema()); };
    if (mq.addEventListener) mq.addEventListener("change", alCambiarSistema);
    else if (mq.addListener) mq.addListener(alCambiarSistema);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var boton = document.getElementById("boton-tema");
    if (!boton) return;
    boton.addEventListener("click", cambiar);
    aplicar(actual());
  });

  window.CODICE_TEMA = { actual: actual, cambiar: cambiar };
})();
