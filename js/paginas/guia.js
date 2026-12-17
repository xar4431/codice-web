import { h, vaciar, insignia, icono } from "../ui.js";

const S = (titulo, ...cuerpo) => h("section.tarjeta", h("h2", titulo), ...cuerpo);

export function mostrar(main) {
  vaciar(main, h("div.columna",
    h("div.cabecera-pagina", h("div", h("h1", "Guía de CODICE"),
      h("p", "Lo justo para no caer, cómo reportar y qué significan los colores."))),
    h("div.pila",
      S("Señales de alarma", h("ul",
        h("li", "Te piden pagar ", h("strong", "por adelantado"), " a una tarjeta personal o por transferencia móvil."),
        h("li", "Te piden un ", h("strong", "código que te llegó por SMS"), " (así roban tu WhatsApp o tu banca)."),
        h("li", "Se hacen pasar por una empresa oficial, un banco o un familiar con «número nuevo» y ", h("strong", "meten prisa"), "."),
        h("li", "Ofertas demasiado buenas: recarga doble, premios, ganancias seguras."),
        h("li", "Enlaces que imitan webs oficiales (", h("span.indicador", "recargas-oficial[.]com"), ")."))),

      S("Si ya pagaste", h("ol",
        h("li", "No envíes más dinero ni códigos, aunque te amenacen o prometan devolverlo."),
        h("li", "Guarda capturas de la conversación, el pago y el perfil."),
        h("li", "Si diste un código de WhatsApp, recupera tu cuenta y activa la verificación en dos pasos."),
        h("li", "Avisa a tu banco, denuncia a las autoridades y ", h("a", { href: "#/reportar" }, "repórtalo aquí"), "."))),

      S("Cómo reportar", h("p", "Pulsa ", h("strong", "Reportar"), " —no hace falta cuenta— y cuenta qué pasó. Pon los datos del ",
        h("strong", "estafador"), " (su número, enlace, perfil o tarjeta), nunca los tuyos. Al terminar guarda el ",
        h("strong", "código privado"), ": con él sigues el caso, respondes y añades pruebas.")),

      S("Tapar tus datos antes de subir una captura", h("ul",
        h("li", h("strong", "Android: "), "Galería → abre la captura → Editar → Marcador/Dibujar → pinta encima de tu nombre y número → Guardar."),
        h("li", h("strong", "iPhone: "), "Fotos → abre la captura → Editar → Marcado (lápiz) → rotulador negro grueso → Listo."),
        h("li", "Tapa lo tuyo (nombre, número, foto, tarjeta) y deja visible lo del estafador. Si algo se escapa, moderación también lo tapa."))),

      S("Qué significan los colores",
        h("div.guia-demo",
          h("div.guia-demo-cab", icono("alerta"), h("strong", "¡Cuidado! Está reportado como estafa")),
          h("div.guia-demo-fila", h("span.indicador", "+53 5••• 0101"), insignia("Riesgo alto", "riesgo-alto")),
          h("p.suave", "3 reportes publicados · desde nov 2026")),
        h("p", insignia("Riesgo alto", "riesgo-alto"), " varios reportes o campaña confirmada. ",
          insignia("Riesgo medio", "riesgo-medio"), " aparece en al menos un reporte publicado."),
        h("p", insignia("Relación fuerte", "nivel-fuerte"), " mismo dato exacto (tarjeta, número o enlace). ",
          insignia("Relación intermedia", "nivel-intermedia"), " varias coincidencias. ",
          insignia("Relación débil", "nivel-debil"), " coincidencias de contexto (zona, fechas, tipo)."),
        h("p", insignia("Estafa confirmada", "ver-confirmada"), " ", insignia("En investigación", "ver-investigacion"), " ",
          insignia("Resuelta", "ver-resuelta"), " ", insignia("Descartada", "ver-descartada")),
        h("p.suave", "CODICE conecta datos, no acusa personas: una tarjeta o número puede ser de alguien a quien se lo robaron o prestaron.")),

      S("Dirección oficial", h("p", "La única oficial es ", h("strong", "codicecuba.org"), ". Cualquier copia en otra dirección es falsa. CODICE no tiene WhatsApp, Telegram ni correo: todo se hace dentro de la web.")))));
}
