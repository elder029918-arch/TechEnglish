import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Big_Shoulders, Kalam } from "next/font/google";
import "./globals.css";

// Cuerpo: Atkinson Hyperlegible. Títulos y marcador: Big Shoulders Display. Letra manuscrita del DT: Kalam.
const ui = Atkinson_Hyperlegible({ variable: "--font-ui", subsets: ["latin"], weight: ["400", "700"] });
// «Big Shoulders Display» es hoy el corte de tamaño grande (opsz) de la familia Big Shoulders.
const display = Big_Shoulders({ variable: "--nf-display", subsets: ["latin"], weight: "variable", axes: ["opsz"] });
const hand = Kalam({ variable: "--nf-hand", subsets: ["latin"], weight: ["400", "700"] });

export const metadata: Metadata = {
  title: "TechEnglish Coach",
  description: "Entrenamiento de inglés para soporte técnico de TI, desde tu nivel real hasta B2 o más.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef3f9" },
    { media: "(prefers-color-scheme: dark)", color: "#16213a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Capacitor inyecta --safe-area-inset-* en <html> antes de hidratar; es esperado.
    <html lang="es" className={`${ui.variable}  ${display.variable}  ${hand.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-bg font-sans text-[16px] leading-relaxed text-ink">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-hand-sm focus:bg-bar focus:px-4 focus:py-2 focus:text-on-bar"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
