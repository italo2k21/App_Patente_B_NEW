import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#1cb0f6",
};

export const metadata: Metadata = {
  title: "Quiz Patente B Italia 2025",
  description:
    "Simulatore ufficiale esame Patente B Italia 2025 — Bilingue IT/ES — 700+ domande aggiornate",
  keywords: [
    "patente B",
    "quiz patente",
    "esame guida",
    "Italia",
    "simulatore",
    "2025",
  ],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Patente B",
  },
  openGraph: {
    title: "Quiz Patente B Italia 2025",
    description:
      "Simulatore ufficiale esame patente B — Bilingue IT/ES — 700+ domande aggiornate 2025",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="application-name" content="Quiz Patente B 2025" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white dark:bg-[#0f0f1a] text-[#3c3c3c] dark:text-[#e0e0e0]`}
        style={{ overscrollBehavior: 'none', WebkitTapHighlightColor: 'transparent' }}
      >
        <ThemeProvider>
          {children}
          <Toaster />
        </ThemeProvider>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                window.addEventListener('load', function() {
                  navigator.serviceWorker.register('/sw.js').catch(function() {});
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
