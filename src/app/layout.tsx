import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next, Literata } from "next/font/google";
import "./globals.css";

const ui = Atkinson_Hyperlegible_Next({ variable: "--font-ui", subsets: ["latin"] });
const practice = Literata({ variable: "--font-practice-face", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TechEnglish Coach",
  description: "Entrenamiento de inglés para soporte técnico de TI, de A2 a B2.",
};

export const viewport: Viewport = { themeColor: "#14213d" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${ui.variable} ${practice.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-[17px] leading-relaxed">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
        >
          Saltar al contenido
        </a>
        {children}
      </body>
    </html>
  );
}
