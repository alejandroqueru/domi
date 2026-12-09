import type { Metadata } from "next";
import { Instrument_Sans, Source_Code_Pro, Wix_Madefor_Display } from "next/font/google";
import type { ReactNode } from "react";
import { ThemeBoot } from "@/components/theme/theme-boot";
import { APP_NAME } from "@/lib/app-name";
import "./globals.css";

const themeBootScript = `(function(){try{var t=localStorage.getItem("fidu_theme");if(t==="dark"){document.documentElement.classList.add("dark");document.documentElement.dataset.theme="fidu-dark"}else{document.documentElement.dataset.theme="fidu"}}catch(e){}})();`;

const display = Wix_Madefor_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["600", "700"],
});

const sans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const mono = Source_Code_Pro({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["500", "600"],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Alquileres en Costa Rica con protección del depósito.",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="es-CR"
      data-theme="fidu"
      suppressHydrationWarning
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <ThemeBoot />
        {children}
      </body>
    </html>
  );
}
