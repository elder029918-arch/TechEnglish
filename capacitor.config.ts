import type { CapacitorConfig } from "@capacitor/cli";

/**
 * La app Android es un "cascarón" nativo que carga la app Next.js desde el servidor
 * (las llamadas a Claude y la base de datos deben quedarse en el servidor).
 *
 * CAP_SERVER_URL:
 *  - Producción en Netlify (por defecto): https://techenglissh.netlify.app
 *  - Emulador con `npm run dev` en tu PC: http://10.0.2.2:3000
 *  - Celular físico en tu wifi: http://IP-DE-TU-PC:3000
 */
const serverUrl = process.env.CAP_SERVER_URL ?? "https://techenglissh.netlify.app";

const config: CapacitorConfig = {
  appId: "com.techenglish.coach",
  appName: "TechEnglish Coach",
  // Solo contiene la pantalla de "sin conexión"; el resto viene del servidor.
  webDir: "capacitor-shell",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
    errorPath: "offline.html",
  },
  android: {
    allowMixedContent: false,
  },
  plugins: {
    SystemBars: {
      insetsHandling: "css",
      initialViewportFitValueHint: "cover",
    },
    SplashScreen: {
      launchShowDuration: 900,
      launchAutoHide: true,
      backgroundColor: "#4f46e5",
      showSpinner: false,
    },
  },
};

export default config;
