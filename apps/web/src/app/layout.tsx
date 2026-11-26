import type { Metadata } from "next";
import { DM_Sans, Newsreader } from "next/font/google";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Providers } from "@/components/providers";

import "./globals.css";
import "./public.css";

const productFont = DM_Sans({
  variable: "--font-product",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: "normal",
  display: "swap",
});
const editorialFont = Newsreader({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: ["500", "600"],
  style: "italic",
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "Mi Hogar en Línea — Arriendos en Quibdó",
    template: "%s · Mi Hogar en Línea",
  },
  description:
    "Marketplace inmobiliario para arrendar casa, apartamento o habitación en Quibdó y el Chocó. Publica, explora y contacta de forma segura.",
  applicationName: "Mi Hogar en Línea",
  keywords: [
    "arriendo",
    "arrendamiento",
    "Quibdó",
    "Chocó",
    "apartamentos",
    "casas",
    "habitaciones",
    "inmobiliaria",
  ],
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "Mi Hogar en Línea",
    title: "Mi Hogar en Línea — Arriendos en Quibdó",
    description:
      "Encuentra y publica inmuebles en arriendo en Quibdó y el Chocó por barrio y presupuesto.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      suppressHydrationWarning
      className={`${productFont.variable} ${editorialFont.variable} h-full antialiased`}
    >
      <body className="bg-background flex min-h-full flex-col">
        <Providers>
          <a className="sr-only focus:not-sr-only focus:p-3" href="#contenido">
            Saltar al contenido
          </a>
          <SiteHeader />
          <main id="contenido" tabIndex={-1} className="flex flex-1 flex-col">
            {children}
          </main>
          <SiteFooter />
        </Providers>
      </body>
    </html>
  );
}
