import type { Metadata } from "next";
import { LocaleProvider } from "@/i18n/client";
import { SITE_CONFIG } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default: `${SITE_CONFIG.name} — Student-Led Social Welfare & Financial Transparency`,
    template: `%s | ${SITE_CONFIG.name}`,
  },
  description: SITE_CONFIG.description,
  keywords: [
    "ACC Community",
    "Bangladesh social welfare",
    "student volunteer community",
    "Ramadan food distribution",
    "nonprofit financial transparency",
    "Bangladesh charity",
  ],
  authors: [{ name: "ACC Community" }],
  openGraph: {
    type: "website",
    locale: "en_BD",
    url: SITE_CONFIG.url,
    siteName: SITE_CONFIG.name,
    title: `${SITE_CONFIG.name} — Together We Care. Together We Make a Difference.`,
    description: SITE_CONFIG.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_CONFIG.name} — Student-Led Social Welfare`,
    description: SITE_CONFIG.description,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const BOOT_INIT_SCRIPT = `
(function(){
  try {
    var stored = localStorage.getItem('acc_theme');
    var theme = (stored === 'dark' || stored === 'light') ? stored : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', theme);
    var loc = localStorage.getItem('acc_locale');
    if (loc === 'bn' || loc === 'en') {
      document.documentElement.setAttribute('lang', loc);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="light" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: BOOT_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-page text-ink antialiased selection:bg-mint selection:text-forest">
        <LocaleProvider>{children}</LocaleProvider>
      </body>
    </html>
  );
}
