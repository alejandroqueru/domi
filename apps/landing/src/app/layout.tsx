import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Instrument_Sans, Spline_Sans_Mono } from "next/font/google";
import { COPY } from "@/lib/copy";
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
  display: "swap",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-spline-sans-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: COPY.es.meta.title,
  description: COPY.es.meta.description,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" className={`${instrumentSans.variable} ${splineSansMono.variable}`}>
      <body className="overflow-x-hidden">{children}</body>
    </html>
  );
}
