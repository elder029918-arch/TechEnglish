// Escribe la URL del servidor en el cascarón offline para que "Reintentar" sepa a dónde volver.
import { writeFileSync } from "node:fs";

const url = process.env.CAP_SERVER_URL ?? "http://10.0.2.2:3000";
writeFileSync("capacitor-shell/config.js", `window.APP_URL = ${JSON.stringify(url)};\n`);
console.log(`Servidor de la app Android: ${url}`);
