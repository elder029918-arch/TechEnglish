import type { CapacitorConfig } from "@capacitor/cli";

/**
 * La app Android es un "cascarón" nativo que carga la app Next.js desde el servidor
 * (las llamadas a Claude y la base de datos deben quedarse en el servidor).
 *
 * CAP_SERVER_URL:
 *  - Emulador de Android Studio con `npm run dev` en tu PC: http://10.0.2.2:3000 (por defecto)
 *  - Celular físico en tu wifi: http://IP-DE-TU-PC:3000
 *  - Producción: https://tu-dominio (Cloudflare)
 */
const serverUrl = process.env.CAP_SERVER_URL ?? "http://10.0.2.2:3000";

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
