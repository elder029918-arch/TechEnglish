// Escribe la URL del servidor en el cascarón offline para que "Reintentar" sepa a dónde volver.
import { writeFileSync } from "node:fs";

const url = process.env.CAP_SERVER_URL ?? "https://techenglissh.netlify.app";
writeFileSync("capacitor-shell/config.js", `window.APP_URL = ${JSON.stringify(url)};\n`);
console.log(`Servidor de la app Android: ${url}`);
