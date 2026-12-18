// CODICE 1.0 · el enrutador de la web publica y del panel
import { pedir, sesion, API, SinConexion } from "./api.js";
import { $, h, vaciar, cargando, toast, etiquetarTabla, icono } from "./ui.js";
import { pantalla as pantallaEstado } from "./mantenimiento.js";  // fijo: debe estar disponible aun sin internet

// las paginas las pido con la edicion de la web pa' que el navegador no me use copias viejas
const E = "?e=" + ((window.CODICE_CONFIG || {}).edicion || "");
const RUTAS = {
  "": () => import("./paginas/inicio.js" + E),
  campanas: () => import("./paginas/campanas.js" + E),
  campana: () => import("./paginas/campana.js" + E),
  caso: () => import("./paginas/caso.js" + E),
  casos: () => import("./paginas/casos.js" + E),
  reportar: () => import("./paginas/reportar.js" + E),
  seguimiento: () => import("./paginas/seguimiento.js" + E),
  cuenta: () => import("./paginas/cuenta.js" + E),
  ayuda: () => import("./paginas/ayuda.js" + E),
  colaborar: () => import("./paginas/colaborar.js" + E),
  nosotros: () => import("./paginas/nosotros.js" + E),
  guia: () => import("./paginas/guia.js" + E),
  terminos: () => import("./paginas/terminos.js" + E),
  privacidad: () => import("./paginas/terminos.js" + E),      // atajo: Términos y privacidad juntos
  transparencia: () => import("./paginas/nosotros.js" + E),   // atajo: "Cómo moderamos" vive en Nosotros
  admin: () => import("./admin/panel.js"),
};

const MENU = [["#/", "¿Es estafa?"], ["#/campanas", "Campañas"], ["#/casos", "Casos"], ["#/nosotros", "Nosotros"], ["#/guia", "Guía"],
  ["#/ayuda", "Ayuda"], ["#/cuenta", "Mi cuenta"], ["#/reportar", "Reportar", "destacado"]];

function pintarMenu(ruta) {
  const menu = $("#menu");
  vaciar(menu, MENU.map(([href, texto, clase]) => h("a", { href, clase, "aria-current": ("#/" + ruta) === href || (ruta === "" && href === "#/") ? "page" : null }, texto)));
}

export function navegar(ruta) { location.hash = "#/" + ruta.replace(/^#?\/?/, ""); }

// boton de "volver atras" bonito. Si ya navegue dentro de la web, vuelvo con el historial (a donde estaba);
// si entre directo por un enlace, me manda al inicio pa' no salirme de CODICE
let huboNavegacion = false;
function botonVolver() {
  return h("a.volver", { href: "#/", onclick: (e) => { if (huboNavegacion) { e.preventDefault(); history.back(); } } },
    icono("atras"), "Volver");
}

let ultimaPagina = null;
async function enrutar() {
  const partes = decodeURIComponent(location.hash.replace(/^#\/?/, "")).split("?")[0].split("/").filter(Boolean);
  const raiz = partes[0] || "";
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const cargador = RUTAS[raiz];
  pintarMenu(raiz);
  $("#menu").classList.remove("abierto");
  $("#boton-menu").setAttribute("aria-expanded", "false");
  document.body.classList.toggle("modo-panel", raiz === "admin");
  const main = $("#principal");
  if (!cargador) {
    vaciar(main, h("div.vacio", h("h1", "Página no encontrada"), h("p", "Puede que el enlace esté mal escrito."), h("a.boton.primario", { href: "#/" }, "Ir al inicio")));
    return;
  }
  if (ultimaPagina !== raiz || raiz !== "admin") vaciar(main, cargando());
  ultimaPagina = raiz;
  try {
    const modulo = await cargador();
    await modulo.mostrar(main, partes.slice(1), params);
    // botón de volver en cada página del usuario (menos el inicio y el panel), y sin duplicar donde ya hay uno propio
    if (raiz && raiz !== "admin" && !main.querySelector(".volver")) main.prepend(botonVolver());
  } catch (e) {
    // sin internet (tu red, p. ej. modo avión) o faro no responde: pantalla de estado (ya viene cargada con la app).
    // pantallaEstado() decide sola si mostrar «sin conexión» o «mantenimiento», y se recarga cuando todo vuelve.
    if (!navigator.onLine || e instanceof SinConexion) {
      vaciar(main, pantallaEstado());
      return;
    }
    console.error(e);
    vaciar(main, h("div.aviso.error", { role: "alert" }, e.message || "Algo salió mal al cargar la página."),
      h("p.centro", { estilo: { marginTop: "16px" } }, h("button.boton", { type: "button", onclick: enrutar }, "Reintentar")));
  }
  if (!params.has("sin-subir")) window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
  contarVisita(raiz);
}

// metricas mias de CODICE: una linea por cada pagina vista. Sin cookies ni Google. El panel no cuenta, y
// si el navegador tiene puesto «No rastrear» no mando na'. Va como texto simple pa' no gastar otra consulta
let primeraVisita = true;
function contarVisita(raiz) {
  if (raiz === "admin" || !API) return;
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const ref = primeraVisita ? document.referrer : "";
  primeraVisita = false;
  try {
    fetch(API + "/api/visita", { method: "POST", body: JSON.stringify({ r: (location.hash || "#/").split("?")[0], f: ref, a: window.innerWidth }),
      headers: { "Content-Type": "text/plain" }, credentials: "omit", mode: "cors", keepalive: true, cache: "no-store" }).catch(() => {});
  } catch { /* sin conexion: no pasa nada */ }
}

async function franjaAlerta() {
  try {
    const d = await pedir("/api/avisos");
    const alerta = d.avisos.find((a) => a.tipo === "alerta");
    const f = $("#franja");
    if (alerta) {
      vaciar(f, "⚠ ", alerta.titulo || "Alerta de estafa activa", " · ",
        h("a", { href: alerta.campana ? `#/campana/${alerta.campana.slug}` : "#/" }, "Ver detalles"));
      f.hidden = false;
    } else f.hidden = true;
    if (d.proteccion) document.body.dataset.proteccion = "1"; else delete document.body.dataset.proteccion;
  } catch { /* sin conexion: la franja no sale y ya */ }
}

$("#boton-menu").addEventListener("click", () => {
  const abierto = $("#menu").classList.toggle("abierto");
  $("#boton-menu").setAttribute("aria-expanded", String(abierto));
});
// La versión del pie se toma de faro (API): primero muestro la de config.js como respaldo instantáneo y luego se corrige sola con la que responde el servidor.
$("#version").textContent = (window.CODICE_CONFIG || {}).version || "1.0.0";
pedir("/api/salud").then((d) => { if (d && d.version) $("#version").textContent = d.version; }).catch(() => {});
// Cuando aparece una tabla del panel (.apilable), le pongo las etiquetas de columna para que en movil se vea como tarjetitas.
new MutationObserver((muts) => {
  for (const m of muts) for (const n of m.addedNodes) {
    if (n.nodeType !== 1) continue;
    if (n.matches?.("table.tabla.apilable")) etiquetarTabla(n);
    n.querySelectorAll?.("table.tabla.apilable").forEach(etiquetarTabla);
  }
}).observe(document.body, { childList: true, subtree: true });
window.addEventListener("hashchange", () => { huboNavegacion = true; });
window.addEventListener("hashchange", enrutar);
window.addEventListener("codice:panel-caducado", () => { sesion.panel = null; toast("Tu sesión del panel terminó por seguridad. Vuelve a entrar.", "error"); });
// enlace de invitacion corto (codicecuba.org/?r=CODIGO): guardo el codigo y mando a crear cuenta
try {
  const sp = new URLSearchParams(location.search);
  const invit = (sp.get("r") || sp.get("ref") || "").trim();
  if (invit) {
    sessionStorage.setItem("codice_ref", invit);
    if (!location.hash || location.hash === "#" || location.hash === "#/") location.hash = "#/cuenta";
  }
} catch { /* na' */ }
// limpio el ?fresh que usa el boton Actualizar (solo sirve pa' forzar la recarga)
try {
  const u = new URL(location.href);
  if (u.searchParams.has("fresh")) { u.searchParams.delete("fresh"); history.replaceState(null, "", u.pathname + u.search + u.hash); }
} catch { /* na' */ }
enrutar();
franjaAlerta();
setInterval(franjaAlerta, 5 * 60 * 1000);

// aviso "Actualizar": aparece solo cuando hay una version nueva publicada (util en la app instalada, que no tiene boton de recargar)
(() => {
  const actual = (window.CODICE_CONFIG || {}).edicion || "";
  if (!actual) return;
  let mostrado = false;
  const barra = h("div.actualizar-bar", { hidden: true, role: "status" },
    h("span", "Versión nueva disponible"),
    h("button.boton.chico.primario", { type: "button", onclick: () => {
      const u = new URL(location.href); u.searchParams.set("fresh", Date.now()); location.replace(u.toString());
    } }, "Actualizar"));
  document.body.append(barra);
  async function revisar() {
    if (mostrado || !navigator.onLine) return;
    try {
      const r = await fetch("config.js?t=" + Date.now(), { cache: "no-store" });
      if (!r.ok) return;
      const m = (await r.text()).match(/edicion:\s*["']([^"']+)["']/);
      if (m && m[1] && m[1] !== actual) { mostrado = true; barra.hidden = false; }
    } catch { /* na' */ }
  }
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") revisar(); });
  setInterval(revisar, 5 * 60 * 1000);
  setTimeout(revisar, 30 * 1000);
})();

// ya no uso service worker (quite lo de «Instalar app»), asi que doy de baja el que se haya quedado registrado
if ("serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
