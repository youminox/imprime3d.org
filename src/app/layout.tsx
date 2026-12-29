import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";
import Imprime3dChatWidget from "@/components/Imprime3dChatWidget";
import {
  SITE_NAME,
  SITE_URL,
  SITE_DESCRIPTION,
  ADSENSE_CLIENT,
  GA_ID,
} from "@/lib/data";
import AmazonClickTracker from "./AmazonClickTracker";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Imprime3D.org — Guías de Impresoras 3D, Filamentos, Slicer y Fallos",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    title: "Imprime3D.org — Guías de Impresoras 3D, Filamentos, Slicer y Fallos",
    description: SITE_DESCRIPTION,
    url: `${SITE_URL}/`,
    siteName: SITE_NAME,
    locale: "es_ES",
    type: "website",
    images: [
      {
        url: `${SITE_URL}/images/imprime3d-og-portada.webp`,
        width: 1536,
        height: 1024,
        alt: "Imprime3D.org — Portal Técnico de Impresión 3D FDM y Resina MSLA",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Imprime3D.org — Impresoras 3D, Filamentos y Solución de Fallos",
    description: SITE_DESCRIPTION,
    images: [`${SITE_URL}/images/imprime3d-og-portada.webp`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const websiteSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        alternateName: ["Imprime3D.org", "Imprime en 3D", "Imprime3D"],
        description: SITE_DESCRIPTION,
        inLanguage: "es",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        alternateName: ["Imprime3D.org", "Imprime en 3D"],
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/imprime3d-og-portada.webp`,
        founder: {
          "@type": "Person",
          name: "Carlos Eden Lingan Borja",
          alternateName: "Charlie Lingan",
          url: `${SITE_URL}/carlos-eden-lingan-borja/`,
        },
      },
    ],
  };

  return (
    <html lang="es" className={`${inter.variable} ${outfit.variable}`}>
      <head>
        {/* Google AdSense Verification & Script */}
        <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
        <script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          crossOrigin="anonymous"
        />
        {/* Google Analytics 4 (GA4) */}
        <script
          async
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-white text-slate-900 antialiased">
        {children}
        <Imprime3dChatWidget />
              <AmazonClickTracker />
      </body>
    </html>
  );
}
