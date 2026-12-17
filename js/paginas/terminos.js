import { h, vaciar } from "../ui.js";

export function mostrar(main) {
  const S = (t, ...c) => h("section.tarjeta", h("h2", t), ...c);
  vaciar(main, h("div.columna",
    h("div.cabecera-pagina", h("div", h("h1", "Términos y privacidad"), h("p", "Las reglas para usar CODICE y qué hacemos con tus datos."))),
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

      S("Anonimato", h("p", "Quien reporta aparece siempre como «Anónimo». Las cuentas solo piden usuario y contraseña: nunca correo ni teléfono. Quien administra CODICE tampoco aparece en la web.")),

      S("Qué se publica y qué queda privado", h("p", "Se publica solo una versión revisada por moderación: un resumen sin datos personales, las pruebas autorizadas (con tus datos tapados, sin metadatos como el GPS y con marca de agua) y los datos del estafador tapados en parte."),
        h("p", "Tu descripción original, tus archivos originales y los datos completos se guardan cifrados en el servidor y solo los ve moderación. Cada vez que alguien los abre queda registrado.")),

      S("Datos técnicos", h("p", "Para frenar abusos, el servidor convierte tu dirección IP en un seudónimo que cambia cada día y se borra a los 30 días. No usamos cookies de seguimiento, ni Google, ni publicidad."),
        h("p", "Si reportas sin cuenta, tu IP se guarda cifrada 7 días solo para frenar sabotajes (avalanchas de reportes falsos); después se borra. La IP completa solo queda en el registro de seguridad (ataques, bloqueos e intentos fallidos de entrar a una cuenta) y se borra sola a los 30 días.")),

      S("Estadísticas de visitas", h("p", "Contamos las visitas para saber qué ayuda más: la página vista, si es móvil o PC, el navegador y el país o la provincia aproximados. No usamos cookies ni Google y no guardamos tu IP: la ubicación se calcula al momento y la IP se descarta. Si tu navegador tiene activado «No rastrear» (DNT o GPC), no contamos tu visita."),
        h("p.tenue", "Ubicación aproximada: ", h("a", { href: "https://db-ip.com", target: "_blank", rel: "noopener" }, "IP Geolocation by DB-IP"), " (licencia CC BY 4.0).")),

      S("Tus derechos", h("p", "Puedes pedir corregir o retirar tu reporte desde ", h("a", { href: "#/ayuda" }, "Ayuda y quejas"), ", y borrar tu cuenta cuando quieras desde «Mi cuenta» (tus reportes quedan como anónimos).")),

      S("Cambios y dirección oficial", h("p", "Estos términos pueden cambiar para mejorar el servicio o cumplir la ley; la versión vigente es la que ves aquí."),
        h("p", "La única dirección oficial es ", h("strong", "codicecuba.org"), ". CODICE no tiene WhatsApp, Telegram ni correo, y nunca te pedirá dinero, contraseñas ni códigos. Cualquier copia en otra dirección es falsa.")))));
}
