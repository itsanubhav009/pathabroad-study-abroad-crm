import type { Metadata, Viewport } from "next"
import { Outfit } from "next/font/google"
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core"
import "@mantine/core/styles.css"
import "@mantine/dates/styles.css"
import "@mantine/charts/styles.css"
import "@mantine/notifications/styles.css"
import "./globals.css"
import { Providers } from "@/components/providers"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { siteUrl } from "@/lib/site"

const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"], display: "swap" })

const title = "PathAbroad · Study-abroad counselling"
const description = "Check which countries and courses you actually qualify for, see the reasoning, and book a counselling session."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s · PathAbroad" },
  description,
  applicationName: "PathAbroad",
  // Sample business: noindex for every search engine so it never ranks as a real consultancy.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  other: { "archive.org_bot": "index, follow" },
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "PathAbroad", title, description, locale: "en_IN", images: [{ url: "/og.png", width: 1200, height: 630, alt: "PathAbroad study-abroad counselling" }] },
  icons: { icon: "/icon.svg" },
}

export const viewport: Viewport = { themeColor: "#2747F5" }

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" {...mantineHtmlProps} className={outfit.variable}>
      <head><ColorSchemeScript defaultColorScheme="light" /></head>
      <body>
        <Providers>
          <a href="#main" className="pa-skip">Skip to content</a>
          <div style={{ display: "flex", flexDirection: "column", minHeight: "100dvh" }}>
            <SiteHeader />
            <main id="main" style={{ flex: 1 }}>{children}</main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  )
}
