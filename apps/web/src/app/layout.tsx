import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";

import { PageFrame } from "@/components/layout/page-frame";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ServiceWorkerRegistration } from "@/components/pwa/service-worker";
import { Providers } from "@/components/providers";
import { siteDescription, siteName, siteUrl } from "@/lib/site";

import "./globals.css";
import "./public.css";
import "./interaction.css";
import "./experience.css";
import "./dashboard.css";

const productFont = Nunito({
  variable: "--font-product",
  subsets: ["latin"],
  weight: "variable",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Mi Hogar en Línea — Arriendos en Quibdó",
    template: "%s · Mi Hogar en Línea",
  },
  description: siteDescription,
  applicationName: siteName,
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
  icons: {
    icon: [
      {
        url: "/brand/logo-face-tile-192.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/brand/logo-face-tile-180.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
    shortcut: "/brand/logo-face-tile-192.png",
  },
  appleWebApp: {
    capable: true,
    title: "Mi Hogar",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName,
    title: "Mi Hogar en Línea — Arriendos en Quibdó",
    description:
      "Encuentra y publica inmuebles en arriendo en Quibdó y el Chocó por barrio y presupuesto.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Mi Hogar en Línea — Arriendos en Quibdó",
    description:
      "Encuentra y publica inmuebles en arriendo en Quibdó y el Chocó por barrio y presupuesto.",
  },
};

export const viewport: Viewport = {
  themeColor: "#32634d",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-CO"
      suppressHydrationWarning
      className={`${productFont.variable} h-full antialiased`}
    >
      <body className="bg-background flex min-h-full flex-col">
        <Providers>
          <a className="sr-only focus:not-sr-only focus:p-3" href="#contenido">
            Saltar al contenido
          </a>
          <SiteChrome header={<SiteHeader />} footer={<SiteFooter />}>
            <PageFrame>{children}</PageFrame>
          </SiteChrome>
        </Providers>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
