// Genera los PNG fuente del ícono y el splash para `npx capacitor-assets generate`.
import { chromium } from "@playwright/test";

const HEADSET = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm0 0a9 9 0 1 1 18 0m0 0v5a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2z"/><path d="M21 16v2a4 4 0 0 1-4 4h-5"/></svg>`;
const GRAD = "linear-gradient(135deg,#4f46e5 0%,#6366f1 55%,#3b82f6 100%)";

const pages = {
  "icon-only.png": [1024, `<div style="width:1024px;height:1024px;background:${GRAD};display:grid;place-items:center"><div style="width:560px;height:560px">${HEADSET}</div></div>`],
  "icon-background.png": [1024, `<div style="width:1024px;height:1024px;background:${GRAD}"></div>`],
  // Zona segura del ícono adaptativo: ~66% central
  "icon-foreground.png": [1024, `<div style="width:1024px;height:1024px;display:grid;place-items:center"><div style="width:420px;height:420px">${HEADSET}</div></div>`],
  "splash.png": [2732, `<div style="width:2732px;height:2732px;background:${GRAD};display:grid;place-items:center"><div style="width:520px;height:520px">${HEADSET}</div></div>`],
  "splash-dark.png": [2732, `<div style="width:2732px;height:2732px;background:#12112a;display:grid;place-items:center"><div style="width:520px;height:520px;padding:60px;border-radius:140px;background:${GRAD};box-sizing:border-box">${HEADSET}</div></div>`],
};

const browser = await chromium.launch(process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {});
for (const [name, [size, html]] of Object.entries(pages)) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:transparent">${html}</body>`);
  await page.screenshot({ path: `assets/${name}`, omitBackground: true });
  await page.close();
}
await browser.close();
console.log("Listo: assets/*.png");
