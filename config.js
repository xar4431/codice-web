// config de la web. Cuando instalo, el script de faro me escribe aqui la direccion del tunel
window.CODICE_CONFIG = {
  api: "https://faro.tail64f9c6.ts.net",   // la direccion del tunel de faro (Tailscale Funnel)
  sitio: "https://codicecuba.org",     // la direccion oficial, la unica de verdad. Cualquier otra es una copia
  version: "1.4.0",   // solo es el respaldo que se ve sin conexion; con conexion el pie toma la version real de faro (API /salud)
  edicion: "2026-12-15.10"   // OJO: subir esto en CADA cambio de la web, si no los navegadores se quedan con las pantallas viejas
};
