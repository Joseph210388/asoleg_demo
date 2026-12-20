import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import { AppToaster } from "@/components/ui/AppToaster";
import { SessionRevocationListener } from "@/features/auth/shared/SessionRevocationListener";
import { CookieConsentProvider } from "@/features/legal/CookieConsentProvider";
import { DemoBadge } from "@/features/demo/DemoBadge";
import { PortfolioNoticeDialog } from "@/features/legal/PortfolioNoticeDialog";
import { ASOLEG_LOGO_VERTICAL_URL } from "@/features/landing/assets/landing-media";
import { I18nProvider } from "@/i18n/I18nProvider";
import "./globals.css";
import { cn } from "@/lib/utils";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600"],
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-newsreader",
  display: "swap",
  weight: ["400", "500", "600"],
  style: ["normal"],
});

export const metadata: Metadata = {
  title: "ASOLEG — Encuentra la seguridad legal que mereces",
  description:
    "Conectamos personas y empresas con abogados verificados. Búsqueda por especialidad y ubicación.",
  // Los favicons (favicon.ico, icon.png, apple-icon.png) los detecta Next.js solos desde esta carpeta
  openGraph: {
    title: "ASOLEG — Encuentra la seguridad legal que mereces",
    images: [{ url: ASOLEG_LOGO_VERTICAL_URL, width: 2000, height: 1824, alt: "ASOLEG" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={cn("h-full", inter.variable, newsreader.variable)}
    >
      <body className="flex min-h-full flex-col">
        <SessionRevocationListener />
        <I18nProvider>
          <CookieConsentProvider>
            {children}
            <AppToaster />
            <PortfolioNoticeDialog />
            <DemoBadge />
          </CookieConsentProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
