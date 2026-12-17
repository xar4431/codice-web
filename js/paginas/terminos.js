import { h, vaciar } from "../ui.js";

export function mostrar(main) {
  const S = (t, ...c) => h("section.tarjeta", h("h2", t), ...c);
  vaciar(main, h("div.columna",
    h("div.cabecera-pagina", h("div", h("h1", "Términos de uso"), h("p", "Las reglas para usar CODICE. Al usar la web, las aceptas."))),
    h("div.pila",
      S("Qué es CODICE", h("p", "CODICE es una plataforma comunitaria y gratuita para prevenir estafas en Cuba. Permite comprobar si un número, perfil, enlace o tarjeta ya fue reportado, y denunciar de forma anónima. La información es colaborativa y orientativa: te ayuda a decidir, no es una sentencia.")),

      S("Qué puedes hacer", h("ul",
        h("li", "Consultar gratis y sin cuenta antes de confiar en alguien."),
        h("li", "Reportar de buena fe un intento de estafa que viviste o viste."),
        h("li", "Aportar pruebas reales (capturas, enlaces, números) de ese caso."))),

      S("Qué no está permitido", h("ul",
        h("li", "Reportes falsos, inventados o por venganza personal."),
        h("li", "Acusar a una persona por su nombre: CODICE conecta datos, no señala personas."),
        h("li", "Publicar datos de víctimas o de terceros (sus nombres, números, fotos o tarjetas)."),
        h("li", "Usar la información para acosar, extorsionar, amenazar o tomar justicia por tu mano."),
        h("li", "Copiar la base de datos de forma masiva, automatizar consultas o intentar vulnerar la seguridad."))),

      S("Sobre lo que reportas", h("p", "Lo que envías lo revisa moderación antes de que se vea. Puede resumirlo, tapar datos, pedirte más pruebas o no publicarlo. Al reportar, das permiso para publicar esa versión revisada con fines de prevención. Tú puedes pedir corregir o retirar tu reporte cuando quieras.")),

      S("La información no acusa a personas", h("p", "Un número, una tarjeta o un enlace reportado es un ", h("strong", "indicador"), ", no una acusación contra una persona. Esos datos pueden pertenecer a alguien a quien se los robaron, se los prestaron o los está suplantando. Empresas como ETECSA o los bancos que aparecen suplantados son ", h("strong", "víctimas"), ", no responsables.")),

      S("Sin garantías", h("p", "CODICE se ofrece «tal cual». No podemos garantizar que toda la información esté completa o actualizada, ni respondemos por las decisiones que tomes a partir de ella. Verifica siempre por tu cuenta antes de pagar o compartir datos. Ante un delito, acude también a las autoridades.")),

      S("Cambios", h("p", "Estos términos pueden cambiar para mejorar el servicio o cumplir la ley. La versión vigente es siempre la que ves aquí.")),

      S("Dirección oficial", h("p", "La única dirección oficial es ", h("strong", "codicecuba.org"), ". CODICE no tiene WhatsApp, Telegram ni correo, y nunca te pedirá dinero, contraseñas ni códigos. Cualquier copia en otra dirección es falsa.")))));
}
