import { h, vaciar, insignia } from "../ui.js";

export function mostrar(main) {
  const S = (t, ...c) => h("section.tarjeta", h("h2", t), ...c);
  vaciar(main, h("div.columna",
    h("div.cabecera-pagina", h("div",
      h("h1", "Nosotros"),
      h("p", "Quiénes somos, qué hacemos y cómo moderamos."))),
    h("div.pila",
      S("Quiénes somos",
        h("p", "CODICE es una iniciativa comunitaria e independiente contra las estafas digitales en Cuba. Detrás hay un equipo comprometido, con experiencia en pentesting (pruebas de seguridad), análisis OSINT (investigación con fuentes abiertas) e investigación digital.")),
      S("Qué hacemos",
        h("p", "Reunimos reportes de la comunidad y denuncias de fuentes públicas, los verificamos y los convertimos en información útil para prevenir y para investigar."),
        h("p", "Nuestro motor relaciona los indicadores de cada caso (números, enlaces, perfiles y cuentas de cobro) para detectar campañas y patrones de fraude, y publicamos alertas revisadas para que cualquiera pueda comprobar antes de pagar.")),
      S("En qué creemos",
        h("p", "Independencia, rigor y privacidad. CODICE nunca te pedirá dinero, contraseñas ni códigos de verificación. No usamos rastreadores ni publicidad, y protegemos siempre a quien reporta: aparece como anónimo.")),

      h("div.cabecera-pagina", { estilo: { marginTop: "8px" } }, h("div", h("h2", "Cómo moderamos"), h("p", "Cómo se revisa un reporte, qué se publica y cómo pedir una corrección."))),

      S("Todo pasa por revisión humana",
        h("p", "Ningún reporte se publica solo. Cada uno entra en una cola y una persona del equipo lo revisa: comprueba que tenga sentido, que traiga pruebas y que no señale a nadie por su nombre. Separamos lo verificado de lo probable, cuidamos la cadena de custodia de las pruebas y emitimos un veredicto por caso.")),
      S("Qué se publica y qué no",
        h("p", "Se publica solo una versión revisada: un resumen sin datos personales y las pruebas autorizadas con tus datos tapados. ", h("strong", "Nunca"), " se publican datos de la víctima o de terceros, ni el nombre de una persona como culpable, ni reportes sin pruebas suficientes.")),
      S("Qué significan los estados", h("p",
        insignia("Estafa confirmada", "ver-confirmada"), " hay pruebas claras o varios reportes. ",
        insignia("En investigación", "ver-investigacion"), " se está revisando. ",
        insignia("Resuelta", "ver-resuelta"), " ya no está activa. ",
        insignia("Descartada", "ver-descartada"), " no se sostuvo."),
        h("p.suave", "Los colores de riesgo y de relación están explicados en la ", h("a", { href: "#/guia" }, "Guía"), ".")),
      S("Conectamos datos, no acusamos personas",
        h("p", "Relacionamos indicadores (números, tarjetas, enlaces) para mostrar patrones. Un dato reportado no prueba que una persona concreta sea culpable: puede ser de alguien a quien se lo robaron, prestaron o suplantan.")),
      S("¿Apareces en un reporte y no debías?",
        h("p", "Puedes pedir que corrijamos o retiremos un dato desde ", h("a", { href: "#/ayuda" }, "Ayuda y quejas"), ". Lo revisamos y, si corresponde, lo arreglamos o lo quitamos. Este es tu derecho a rectificación.")),
      S("Equipo anónimo y con control",
        h("p", "Quien modera no aparece en la web, por su seguridad. Cada vez que alguien del equipo abre un dato privado queda registrado, para evitar abusos desde dentro.")),

      h("section.tarjeta",
        h("h2", "Colabora"),
        h("p", "¿Trabajas en seguridad, OSINT o investigación y quieres aportar? Nos interesa tu ayuda."),
        h("div.fila-botones",
          h("a.boton.primario", { href: "#/colaborar" }, "Quiero colaborar"),
          h("a.boton", { href: "#/reportar" }, "Reportar una estafa"))))));
}
