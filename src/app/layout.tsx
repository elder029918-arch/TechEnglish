import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const ui = Plus_Jakarta_Sans({ variable: "--font-ui", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TechEnglish Coach",
  description: "Entrenamiento de inglés para soporte técnico de TI, desde tu nivel real hasta B2 o más.",
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef0ff" },
    { media: "(prefers-color-scheme: dark)", color: "#12112a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // Capacitor inyecta --safe-area-inset-* en <html> antes de hidratar; es esperado.
    <html lang="es" className={`${ui.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-bg font-sans text-[16px] leading-relaxed text-ink">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
