// Dos estados: (1) el usuario sin internet, (2) el servidor (faro) caído/en mantenimiento.
// Se distinguen con navigator.onLine. Ambos reintentan solos y recargan en cuanto todo vuelve.
import { API } from "./api.js";
import { h, vaciar } from "./ui.js";

const CADA = 20;
let vigilando = null;
let alVolverInternet = null;

async function faroResponde() {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 6000);
  try {
    const r = await fetch(API + "/api/salud", { cache: "no-store", credentials: "omit", mode: "cors", signal: c.signal });
    return r.ok;
  } catch { return false; } finally { clearTimeout(t); }
}

// --- ilustraciones inline (se adaptan al tema con las variables de color) ---
const NS = "http://www.w3.org/2000/svg";
function s(tag, attrs = {}, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  for (const kid of kids) if (kid) e.append(kid);
  return e;
}
function lienzo(...kids) {
  const svg = s("svg", { viewBox: "0 0 480 300", role: "img", "aria-hidden": "true", preserveAspectRatio: "xMidYMid meet" });
  svg.append(s("rect", { x: 1, y: 1, width: 478, height: 298, rx: 22, class: "ilus-bg" }), ...kids);
  return svg;
}
// sin internet: señal wifi con una raya roja
function ilusOffline() {
  const arco = (r) => { const dx = r * 0.866, dy = r * 0.5; return s("path", { d: `M${240 - dx} ${200 - dy} A${r} ${r} 0 0 1 ${240 + dx} ${200 - dy}`, class: "ilus-acento", "stroke-width": 11, "stroke-linecap": "round" }); };
  return lienzo(
    arco(108), arco(74), arco(40),
    s("circle", { cx: 240, cy: 200, r: 8, class: "ilus-acento-f" }),
    s("line", { x1: 150, y1: 116, x2: 342, y2: 252, class: "ilus-corte", "stroke-width": 16, "stroke-linecap": "round" }),
    s("line", { x1: 150, y1: 116, x2: 342, y2: 252, class: "ilus-alerta", "stroke-width": 7, "stroke-linecap": "round" }));
}
// mantenimiento: engranajes
function engranaje(cx, cy, escala) {
  return s("g", { transform: `translate(${cx} ${cy}) scale(${escala}) translate(-12 -12)` },
    s("circle", { cx: 12, cy: 12, r: 3, class: "ilus-acento", "stroke-width": 1.4 }),
    s("path", { class: "ilus-acento", "stroke-width": 1.4, "stroke-linejoin": "round", "stroke-linecap": "round", d: "M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" }));
}
function ilusMantenimiento() { return lienzo(engranaje(196, 170, 9), engranaje(320, 108, 5.2)); }

function detener() {
  clearInterval(vigilando); vigilando = null;
  if (alVolverInternet) { window.removeEventListener("online", alVolverInternet); alVolverInternet = null; }
}

/** pantalla completa, pa' las paginas que necesitan a faro si o si (reportar, casos, cuenta, panel…) */
export function pantalla() {
  const offline = !navigator.onLine;
  const cfg = offline
    ? { ilus: ilusOffline(), titulo: "Sin conexión a internet", texto: "No logramos conectar. CODICE necesita internet para funcionar. Revisa tus datos móviles o el WiFi: esta página se reconectará sola en cuanto vuelva la señal.", comprobar: false }
    : { ilus: ilusMantenimiento(), titulo: "Estamos haciendo mantenimiento", texto: "El servidor de CODICE no responde ahora mismo. Vuelve en unos minutos: esta página se recargará sola en cuanto vuelva.", comprobar: true };
  const estado = h("p.mant-estado", { "aria-live": "polite" });
  const boton = h("button.boton", { type: "button" }, "Reintentar ahora");
  const caja = h("section.mantenimiento", { role: "status" },
    h("div.mant-imagen.ilus", cfg.ilus),
    h("h1", cfg.titulo),
    h("p.mant-texto", cfg.texto),
    estado,
    h("div.mant-acciones", boton, cfg.comprobar ? h("a.boton.primario", { href: "#/" }, "Comprobar un número") : null),
    cfg.comprobar ? h("p.tenue.mini", "«Comprobar un número» sigue funcionando con la última copia publicada de CODICE.") : null);
  let quedan = CADA;
  const linea = () => offline ? `Sin conexión. Reintento en ${quedan} s.` : `Sin conexión con el servidor. Nuevo intento en ${quedan} s.`;
  const pintar = (t) => vaciar(estado, h("span.mant-punto"), t);
  const probar = async () => {
    pintar("Comprobando la conexión…");
    if (await faroResponde()) { pintar("¡Ya volvió! Cargando…"); detener(); setTimeout(() => location.reload(), 600); return; }
    quedan = CADA;
  };
  boton.addEventListener("click", probar);
  detener();
  vigilando = setInterval(() => {
    if (!caja.isConnected) { detener(); return; }
    quedan -= 1;
    if (quedan <= 0) probar(); else pintar(linea());
  }, 1000);
  alVolverInternet = () => probar();           // si el navegador recupera internet, probamos enseguida
  window.addEventListener("online", alVolverInternet);
  pintar(linea());
  return caja;
}

/** aviso chiquito pa' las paginas que siguen funcionando con la copia (portada, campañas) */
export function aviso(texto) {
  const offline = !navigator.onLine;
  const titulo = offline ? "Sin conexión a internet" : "Servidor en mantenimiento";
  const t = texto || (offline
    ? "Revisa tu conexión. CODICE necesita internet para mostrar la información más reciente."
    : "Mostramos la última copia publicada. Reportar y ver casos volverá en cuanto termine.");
  return h("div" + (offline ? ".mant-aviso.offline" : ".mant-aviso"), { role: "status" },
    h("div.mant-aviso-ic", offline ? ilusOffline() : ilusMantenimiento()),
    h("div", h("strong", titulo), h("p", t)));
}
