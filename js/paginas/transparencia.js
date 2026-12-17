import { h, vaciar, insignia } from "../ui.js";

export function mostrar(main) {
  const S = (t, ...c) => h("section.tarjeta", h("h2", t), ...c);
  vaciar(main, h("div.columna",
    h("div.cabecera-pagina", h("div", h("h1", "Cómo moderamos"), h("p", "Cómo se revisa un reporte, qué se publica y cómo pedir una corrección."))),
    h("div.pila",
      S("Todo pasa por revisión humana", h("p", "Ningún reporte se publica solo. Cuando envías uno, entra en una cola y una persona del equipo de moderación lo revisa: comprueba que tenga sentido, que traiga pruebas y que no señale a nadie por su nombre.")),

      S("Qué se publica", h("p", "Solo una versión revisada: un resumen sin datos personales, las pruebas que moderación autoriza (con tus datos tapados, sin metadatos como el GPS y con marca de agua) y los datos del estafador tapados en parte. Lo original queda privado y cifrado en el servidor.")),

      S("Qué nunca se publica", h("ul",
        h("li", "Datos de la víctima o de terceros (nombres, números, fotos, tarjetas)."),
        h("li", "El nombre de una persona como culpable."),
        h("li", "Reportes sin pruebas suficientes o que parecen venganza."))),

      S("Qué significan los estados", h("p",
        insignia("Estafa confirmada", "ver-confirmada"), " hay pruebas claras o varios reportes. ",
        insignia("En investigación", "ver-investigacion"), " se está revisando. ",
        insignia("Resuelta", "ver-resuelta"), " ya no está activa. ",
        insignia("Descartada", "ver-descartada"), " no se sostuvo."),
        h("p.suave", "Los colores de riesgo y de relación están explicados en la ", h("a", { href: "#/guia" }, "Guía"), ".")),

      S("Conectamos datos, no acusamos personas", h("p", "CODICE relaciona indicadores (números, tarjetas, enlaces) para mostrar patrones. Un dato reportado no prueba que una persona concreta sea culpable: puede ser de alguien a quien se lo robaron, prestaron o suplantan.")),

      S("¿Apareces en un reporte y no debías?", h("p", "Puedes pedir que corrijamos o retiremos un dato desde ", h("a", { href: "#/ayuda" }, "Ayuda y quejas"), ". Lo revisamos y, si corresponde, lo arreglamos o lo quitamos. Este es tu derecho a rectificación.")),

      S("Equipo anónimo y con control", h("p", "Quien modera no aparece en la web, por su seguridad. Cada vez que alguien del equipo abre un dato privado queda registrado, para evitar abusos desde dentro.")))));
}
