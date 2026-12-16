import { pedir, sesion, ErrorApi } from "../api.js";
import { h, vaciar, campo, pestanas, toast, insignia, fecha, fechaHora, copiar, confirmar, erroresEnFormulario, icono } from "../ui.js";

// avatar anonimo segun el rol (no fotos, no datos personales): usuario = silueta, moderador = escudo+check, admin = escudo+estrella
function svgRol(paths, circulo) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  if (circulo) { const c = document.createElementNS(ns, "circle"); c.setAttribute("cx", circulo[0]); c.setAttribute("cy", circulo[1]); c.setAttribute("r", circulo[2]); svg.append(c); }
  for (const d of paths) { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); svg.append(p); }
  return svg;
}
function claseRol(rol) { return rol === "admin" ? "admin" : rol === "moderador" ? "moderador" : "usuario"; }
// el icono de cada rol (lo usan tanto el avatar como los escudos del fondo animado)
function iconoRol(clase) {
  if (clase === "admin") return { paths: ["M12 3.2l6.5 2.6v4.8c0 4.2-2.8 6.6-6.5 7.6-3.7-1-6.5-3.4-6.5-7.6V5.8z", "M13.7 9.6a1.7 1.7 0 1 1-3.4 0 1.7 1.7 0 0 1 3.4 0z", "M12 11.3v4M12 13.4h1.5"] };
  if (clase === "moderador") return { paths: ["M12 3.2l6.5 2.6v4.8c0 4.2-2.8 6.6-6.5 7.6-3.7-1-6.5-3.4-6.5-7.6V5.8z", "M9 11.8l2 2 4-4.2"] };
  return { paths: ["M5.5 19c0-3.6 2.9-5.5 6.5-5.5s6.5 1.9 6.5 5.5"], circulo: [12, 9, 3.2] };
}
function avatarRol(rol) {
  const clase = claseRol(rol);
  const { paths, circulo } = iconoRol(clase);
  return h("div.perfil-avatar.rol-" + clase, svgRol(paths, circulo));
}
export async function mostrar(main) {
  if (!sesion.usuario) return acceso(main);
  let yo;
  try { yo = (await pedir("/api/cuenta")).cuenta; }
  catch (e) { if (e instanceof ErrorApi && e.estado === 401) { sesion.usuario = null; return acceso(main); } throw e; }
  if (yo.sancion && ["baneo", "suspension", "silencio"].includes(yo.sancion.tipo)) pantallaSancion(main, yo);
  else panelCuenta(main, yo);
}

function mostrarCodigos(codigos) {
  return h("div.pila", h("p", "Estos son tus ", h("strong", "8 códigos de recuperación"), ". Cada uno sirve una sola vez para entrar si olvidas la contraseña. Guárdalos en un lugar seguro (captura o papel)."),
    h("div.codigo-privado", codigos.join("  ·  ")), h("button.boton", { type: "button", onclick: () => copiar(codigos.join("\n")) }, "Copiar códigos"));
}

function acceso(main) {
  const caja = h("div.tarjeta", { estilo: { maxWidth: "520px", margin: "0 auto" } });
  const formEntrar = () => {
    const u = h("input", { type: "text", name: "usuario", autocomplete: "username", autocapitalize: "none" });
    const c = h("input", { type: "password", name: "clave", autocomplete: "current-password" });
    const f = h("form", { onsubmit: async (e) => {
      e.preventDefault();
      try {
        const r = await pedir("/api/cuenta/entrar", { metodo: "POST", datos: { usuario: u.value, clave: c.value } });
        sesion.usuario = r.token; toast("Sesión iniciada.", "ok"); mostrar(main);
      } catch (err) { toast(err.message, "error"); }
    } }, campo("Usuario", u), campo("Contraseña", c), h("button.boton.primario.ancho", { type: "submit" }, "Entrar"));
    return f;
  };
  const formRegistro = () => {
    const u = h("input", { type: "text", name: "usuario", autocomplete: "username", autocapitalize: "none", maxlength: 32 });
    const c = h("input", { type: "password", name: "clave", autocomplete: "new-password" });
    const c2 = h("input", { type: "password", name: "clave2", autocomplete: "new-password" });
    const captchaImg = h("img", { alt: "Código de seguridad", width: 220, height: 72 });
    const cap = h("input", { type: "text", name: "captcha", autocomplete: "off", maxlength: 8, estilo: { maxWidth: "160px" } });
    let capId = null;
    const recargar = async () => { try { const x = await pedir("/api/captcha"); capId = x.id; captchaImg.src = x.imagen; cap.value = ""; } catch { /* na' */ } };
    recargar();
    const trampa = h("input", { type: "text", name: "sitio_web", tabindex: "-1", autocomplete: "off" });
    const f = h("form", { onsubmit: async (e) => {
      e.preventDefault();
      if (c.value !== c2.value) { erroresEnFormulario(f, { clave2: "Las contraseñas no coinciden." }); return; }
      try {
        const r = await pedir("/api/cuenta/registro", { metodo: "POST", datos: { usuario: u.value.trim().toLowerCase(), clave: c.value, captcha_id: capId, captcha: cap.value, sitio_web: trampa.value, ref: refGuardado() } });
        try { sessionStorage.removeItem("codice_ref"); } catch { /* na' */ }
        sesion.usuario = r.token;
        vaciar(caja, h("h2", "¡Cuenta creada!"), mostrarCodigos(r.codigos), h("a.boton.primario", { href: "#/cuenta", onclick: () => setTimeout(() => mostrar(main)) }, "Ya los guardé, continuar"));
      } catch (err) { toast(err.message, "error"); erroresEnFormulario(f, err.campos); if (err.campos?.captcha || /imagen/.test(err.message)) recargar(); }
    } }, h("p.suave", "Solo pedimos un nombre de usuario y una contraseña. Nunca correo ni teléfono. No uses tu nombre real."),
      campo("Usuario", u, { ayuda: "3 a 32 caracteres: minúsculas, números, punto o guion." }),
      campo("Contraseña", c, { ayuda: "Mínimo 10 caracteres. Mejor una frase que recuerdes." }), campo("Repite la contraseña", c2, { nombre: "clave2" }),
      h("div.campo", h("label", "Escribe los caracteres de la imagen"), h("div.captcha", captchaImg, cap, h("button.boton.fantasma.chico", { type: "button", onclick: recargar }, "Otra imagen")), h("div.error", { datos: { campo: "captcha" } })),
      h("div.trampa", { "aria-hidden": "true" }, trampa), h("button.boton.primario.ancho", { type: "submit" }, "Crear cuenta"));
    return f;
  };
  const formRecuperar = () => {
    const u = h("input", { type: "text", name: "usuario", autocapitalize: "none" });
    const cod = h("input", { type: "text", name: "codigo", autocomplete: "off" });
    const n = h("input", { type: "password", name: "nueva", autocomplete: "new-password" });
    return h("form", { onsubmit: async (e) => {
      e.preventDefault();
      try {
        const r = await pedir("/api/cuenta/recuperar", { metodo: "POST", datos: { usuario: u.value.trim().toLowerCase(), codigo: cod.value, nueva: n.value } });
        sesion.usuario = r.token; toast("Contraseña cambiada. Ya estás dentro.", "ok"); mostrar(main);
      } catch (err) { toast(err.message, "error"); }
    } }, h("p.suave", "Usa uno de tus códigos de recuperación, o el código temporal que te dé el equipo por un ticket."),
      campo("Usuario", u), campo("Código de recuperación", cod), campo("Nueva contraseña", n), h("button.boton.primario.ancho", { type: "submit" }, "Cambiar contraseña"));
  };
  const cuerpo = h("div");
  vaciar(main, h("div.cabecera-pagina", h("div", h("h1", "Mi cuenta"), h("p", "La cuenta es opcional: puedes reportar sin ella. Con cuenta sigues tus reportes y tickets en un solo lugar."))),
    vaciar(caja, pestanas([["entrar", "Entrar"], ["registro", "Crear cuenta"], ["recuperar", "Olvidé la contraseña"]], (k) => {
      vaciar(cuerpo, { entrar: formEntrar, registro: formRegistro, recuperar: formRecuperar }[k]());
    }), cuerpo));
}

function pantallaSancion(main, yo) {
  const s = yo.sancion;
  const titulos = { baneo: "Tu cuenta está bloqueada de forma permanente", suspension: "Tu cuenta está suspendida", silencio: "No puedes enviar reportes por ahora" };
  const texto = h("textarea", { maxlength: 2000, placeholder: "Explica por qué crees que es un error" });
  vaciar(main, h("section.tarjeta.bloqueo." + s.tipo,
    h("div.bloqueo-cab", h("span.bloqueo-icono", icono("candado", 26)),
      h("div", h("h1", { estilo: { margin: 0, fontSize: "1.4rem" } }, titulos[s.tipo]),
        h("p.suave", { estilo: { margin: "2px 0 0" } }, s.hasta ? `Hasta el ${fecha(s.hasta)}` : "Sin fecha de fin"))),
    h("p", { estilo: { marginTop: "16px" } }, h("strong", "Motivo: "), s.motivo),
    h("div.aviso", "Puedes seguir consultando la web, buscar datos sospechosos y ver campañas y casos."),
    s.revision_pedida ? h("p.aviso.ok", { estilo: { marginTop: "12px" } }, "Ya pediste la revisión. La respuesta llegará a tus tickets.") :
      h("form.pila", { estilo: { marginTop: "16px" }, onsubmit: async (e) => {
        e.preventDefault();
        try { await pedir("/api/cuenta/sancion/revision", { metodo: "POST", datos: { texto: texto.value } }); toast("Revisión pedida. Te responderemos en un ticket.", "ok"); mostrar(main); }
        catch (err) { toast(err.message, "error"); }
      } }, h("h2", { estilo: { marginBottom: "4px" } }, "Pedir revisión (una sola vez)"), texto, h("div", h("button.boton.primario", { type: "submit" }, "Pedir revisión"))),
    yo.tickets.length ? h("p", { estilo: { marginTop: "12px" } }, h("a", { href: "#/ayuda" }, "Ver mis tickets")) : null,
    h("button.boton.fantasma", { type: "button", estilo: { marginTop: "12px" }, onclick: () => salir(main) }, "Cerrar sesión")));
}

async function salir(main) {
  try { await pedir("/api/cuenta/salir", { metodo: "POST" }); } catch { /* da igual */ }
  sesion.usuario = null; mostrar(main);
}

// nivel de fama segun la confianza (estrellas 1-5 + nombre)
function famaDe(conf) {
  if (conf < 0) return { estrellas: 1, nombre: "En observación" };
  if (conf <= 2) return { estrellas: 1, nombre: "Novato" };
  if (conf <= 7) return { estrellas: 2, nombre: "Colaborador" };
  if (conf <= 19) return { estrellas: 3, nombre: "Confiable" };
  if (conf <= 39) return { estrellas: 4, nombre: "Destacado" };
  return { estrellas: 5, nombre: "Veterano" };
}
function estrellasFama(n) {
  const cont = h("div.fama-estrellas", { "aria-hidden": "true" });
  for (let i = 1; i <= 5; i++) cont.append(h("span" + (i <= n ? ".llena" : ""), "★"));
  return cont;
}
// el ?ref= del enlace de invitacion: lo guardo para que sobreviva al cambiar de pestaña
function refGuardado() {
  try {
    const hq = new URLSearchParams(location.hash.split("?")[1] || "");
    const sq = new URLSearchParams(location.search || "");
    const r = (hq.get("ref") || sq.get("r") || sq.get("ref") || "").trim();
    if (r) sessionStorage.setItem("codice_ref", r);
    return sessionStorage.getItem("codice_ref") || "";
  } catch { return ""; }
}
function tarjetaReferidos(yo) {
  const enlace = `${location.origin}/?r=${yo.codigo_ref}`;
  const mensajeRef = "🔦 Ayúdame a frenar las estafas digitales en Cuba. Con CODICE compruebas gratis si un número, perfil, enlace o tarjeta ya fue reportado antes de pagar, y denuncias de forma anónima. Cada reporte protege a más personas. Súmate:";
  const textoRef = mensajeRef + "\n" + enlace;
  const campo = h("input.ref-enlace", { type: "text", readOnly: true, value: enlace, onclick: (e) => e.target.select() });
  const acciones = [
    h("button.boton.primario", { type: "button", onclick: () => { copiar(textoRef); toast("Mensaje y enlace copiados", "ok"); } }, "Copiar enlace"),
  ];
  if (navigator.share) acciones.push(h("button.boton", { type: "button", onclick: () => navigator.share({ title: "CODICE", text: mensajeRef, url: enlace }).catch(() => {}) }, "Compartir"));
  return h("section.tarjeta.ref-card",
    h("h2", "Invita a CODICE y gana confianza"),
    h("p.suave", "Comparte tu enlace. Cada persona que cree su cuenta con él te suma confianza (hay un tope para evitar abusos)."),
    h("div.ref-fila", campo, h("div.ref-acciones", ...acciones)),
    h("p.tenue", yo.invitados ? `Has invitado a ${yo.invitados} ${yo.invitados === 1 ? "persona" : "personas"}.` : "Todavía no has invitado a nadie."));
}

// icono de secciones (cuadricula) local: distinto a la hamburguesa del menu del sitio; no depende de ui.js (que puede quedar en cache)
function iconoMenu(tam = 22) {
  const ns = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(ns, "svg");
  s.setAttribute("width", tam); s.setAttribute("height", tam); s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("fill", "none"); s.setAttribute("stroke", "currentColor"); s.setAttribute("stroke-width", "2");
  s.setAttribute("stroke-linecap", "round"); s.setAttribute("stroke-linejoin", "round"); s.setAttribute("aria-hidden", "true");
  for (const d of ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"]) { const p = document.createElementNS(ns, "path"); p.setAttribute("d", d); s.append(p); }
  return s;
}

function panelCuenta(main, yo) {
  const avisoActivo = yo.sancion?.tipo === "aviso";
  const estadoChip = avisoActivo
    ? h("span.chip.atencion", icono("candado"), "Aviso de moderación")
    : h("span.chip.ok", icono("escudo"), "Cuenta activa");
  const secciones = {
    reportes: () => yo.reportes.length ? h("div.rejilla-cuenta", yo.reportes.map((r) =>
      h("a.ficha-cuenta", { href: r.estado === "aprobado" ? `#/caso/${r.codigo}` : `#/seguimiento/${r.codigo}` },
        h("div.ficha-top", h("span.ficha-titulo", r.codigo), insignia(r.estado_nombre, "estado-" + r.estado)),
        h("span", r.tipo || "Reporte"),
        h("span.ficha-meta", `Enviado ${fecha(r.creado)} · act. ${fechaHora(r.actualizado)}`))))
      : h("div.vacio", h("p", "Aún no tienes reportes guardados en tu cuenta."), h("a.boton.primario", { href: "#/reportar" }, "Reportar una estafa")),
    tickets: () => yo.tickets.length ? h("div.rejilla-cuenta", yo.tickets.map((t) =>
      h("a.ficha-cuenta", { href: `#/ayuda/${t.codigo}` },
        h("div.ficha-top", h("span.ficha-titulo", t.codigo), insignia(t.estado)),
        t.motivo ? h("span", t.motivo) : null,
        h("span.ficha-meta", `Actualizado ${fechaHora(t.actualizado)}`))))
      : h("p.tenue", "No tienes tickets. ", h("a", { href: "#/ayuda" }, "Abrir uno")),
    solicitudes: () => yo.solicitudes.length ? h("div.rejilla-cuenta", yo.solicitudes.map((s) =>
      h("div.ficha-cuenta.sin-enlace",
        h("div.ficha-top", h("span.ficha-titulo", s.codigo), insignia(s.estado)),
        h("span.ficha-meta", s.respuesta || "Sin respuesta todavía"))))
      : h("p.tenue", "¿Quieres ayudar a moderar? ", h("a", { href: "#/colaborar" }, "Envía una solicitud")),
    seguridad: () => seguridadCuenta(main, yo),
  };
  const tabs = [["reportes", `Reportes · ${yo.reportes.length}`], ["tickets", `Tickets · ${yo.tickets.length}`], ["solicitudes", `Solicitudes · ${yo.solicitudes.length}`], ["seguridad", "Seguridad"]];
  const f = famaDe(yo.confianza ?? 0);
  const fila = (k, v) => h("div.perfil3-fila", h("span.k", k), h("span.v", v));

  // menu lateral (se abre desde la izquierda); al elegir una seccion se muestra esa vista directamente
  let vista = null; // null = perfil
  const items = {};
  const drawer = h("aside.cuenta-drawer", { role: "dialog", "aria-modal": "true", "aria-label": "Secciones de mi cuenta" });
  const fondo = h("div.cuenta-drawer-fondo", { onclick: () => cerrarMenu() });
  const abrirMenu = () => { fondo.classList.add("abierto"); drawer.classList.add("abierto"); };
  const cerrarMenu = () => { fondo.classList.remove("abierto"); drawer.classList.remove("abierto"); };
  const ir = (k) => { vista = k; cerrarMenu(); pinta(); window.scrollTo(0, 0); };
  const cabBtn = h("button.cuenta-drawer-perfil", { type: "button", onclick: () => ir(null) },
    avatarRol(yo.rol), h("div.cuenta-drawer-id", h("strong", yo.usuario), h("span.tenue", "Ver mi perfil")));
  drawer.append(
    h("div.cuenta-drawer-cab", cabBtn,
      h("button.cuenta-drawer-x", { type: "button", "aria-label": "Cerrar menú", onclick: () => cerrarMenu() }, icono("x", 20))));
  tabs.forEach(([k, etiqueta]) => {
    const b = h("button.cuenta-drawer-item", { type: "button", onclick: () => ir(k) }, h("span", etiqueta), icono("flecha", 18));
    items[k] = b; drawer.append(b);
  });

  const botonMenu = (clase, etiqueta) => h("button." + clase, { type: "button", "aria-label": "Abrir secciones", onclick: () => abrirMenu() }, iconoMenu(20), etiqueta ? h("span", etiqueta) : null);
  const tarjetaPerfil = () => h("section.tarjeta.perfil3",
    botonMenu("cuenta-menu-btn", "Secciones"),
    h("div.perfil3-band", { "aria-hidden": "true" }),
    h("div.perfil3-cuerpo",
      avatarRol(yo.rol),
      h("h1.perfil3-nombre", yo.usuario),
      h("div.perfil3-sub", h("div.fama", estrellasFama(f.estrellas), h("span.fama-nombre", "Nivel " + f.estrellas))),
      h("div.perfil3-estado", estadoChip),
      h("div.perfil3-filas",
        fila("Confianza", String(yo.confianza ?? 0)),
        fila("Reportes publicados", String(yo.publicados ?? 0)),
        fila("Invitados", String(yo.invitados ?? 0)),
        fila("Miembro desde", fecha(yo.creado))),
      h("div.perfil3-acciones",
        (yo.rol !== "usuario") ? h("a.boton", { href: "#/admin" }, "Ir al panel") : null,
        h("a.boton.primario", { href: "#/reportar" }, "Reportar"),
        h("button.boton.fantasma", { type: "button", onclick: () => salir(main) }, "Salir"))));
  const avisoNodo = () => avisoActivo ? h("div.aviso.atencion.aviso-cuenta", h("strong", "Aviso de moderación: "), yo.sancion.motivo, " ",
    h("button.boton.chico", { type: "button", onclick: async () => { await pedir("/api/cuenta/sancion/visto", { metodo: "POST" }); mostrar(main); } }, "Entendido")) : null;

  function pinta() {
    for (const key in items) items[key].classList.toggle("activo", key === vista);
    cabBtn.classList.toggle("activo", vista === null);
    if (vista === null) {
      vaciar(main, tarjetaPerfil(), avisoNodo(), yo.codigo_ref ? tarjetaReferidos(yo) : null, fondo, drawer);
    } else {
      vaciar(main,
        h("button.volver", { type: "button", onclick: () => ir(null) }, icono("atras"), "Volver al perfil"),
        h("div.cuenta-seccion-cab", botonMenu("cuenta-menu-plano"), h("h1.cuenta-titulo", tabs.find((t) => t[0] === vista)[1])),
        secciones[vista](),
        fondo, drawer);
    }
  }
  pinta();
}

function seguridadCuenta(main, yo) {
  const actual = h("input", { type: "password", name: "actual", autocomplete: "current-password" });
  const nueva = h("input", { type: "password", name: "nueva", autocomplete: "new-password" });
  const caja = h("div");
  return h("div.pila",
    h("form", { onsubmit: async (e) => {
      e.preventDefault();
      try { await pedir("/api/cuenta/clave", { metodo: "POST", datos: { actual: actual.value, nueva: nueva.value } }); toast("Contraseña cambiada. Se cerraron tus otras sesiones.", "ok"); actual.value = nueva.value = ""; }
      catch (err) { toast(err.message, "error"); }
    } }, h("h3", "Cambiar contraseña"), campo("Contraseña actual", actual), campo("Nueva contraseña", nueva), h("button.boton", { type: "submit" }, "Cambiar")),
    h("hr.separador"),
    h("div", h("h3", "Códigos de recuperación"), h("p.suave", "Genera 8 códigos nuevos (los anteriores dejan de valer)."),
      h("button.boton", { type: "button", onclick: async () => {
        const c = prompt("Escribe tu contraseña para generar códigos nuevos:");
        if (!c) return;
        try { const r = await pedir("/api/cuenta/codigos", { metodo: "POST", datos: { clave: c } }); vaciar(caja, mostrarCodigos(r.codigos)); } catch (err) { toast(err.message, "error"); }
      } }, "Generar códigos nuevos"), caja),
    h("hr.separador"),
    h("div.fila", h("button.boton", { type: "button", onclick: async () => { await pedir("/api/cuenta/salir-todas", { metodo: "POST" }); sesion.usuario = null; toast("Se cerraron todas tus sesiones.", "ok"); mostrar(main); } }, "Cerrar todas mis sesiones"),
      yo.rol === "usuario" ? h("button.boton.peligro", { type: "button", onclick: async () => {
        if (!(await confirmar("Borrar mi cuenta", "Se borrará tu cuenta. Tus reportes seguirán existiendo como anónimos. Esta acción no se puede deshacer.", { boton: "Borrar cuenta", peligro: true }))) return;
        const c = prompt("Escribe tu contraseña para confirmar:");
        if (!c) return;
        try { await pedir("/api/cuenta/borrar", { metodo: "POST", datos: { clave: c } }); sesion.usuario = null; toast("Cuenta borrada.", "ok"); location.hash = "#/"; } catch (err) { toast(err.message, "error"); }
      } }, "Borrar mi cuenta") : null));
}
