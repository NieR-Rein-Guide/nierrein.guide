/* eslint-disable @next/next/no-page-custom-font -- Fonts are global in the App Router root layout. */
import type { Metadata } from "next";
import Script from "next/script";
import type { JSX } from "react";
import "@styles/index.scss";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/scrollbar";
import "rc-slider/assets/index.css";
import Providers from "./providers";
import { env } from "../env";
import { SITE_URL } from "@config/constants";
import { getCachedCurrentDate } from "@libs/cached-date";
import { CurrentDateProvider } from "@components/CurrentDateProvider";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/app.webmanifest",
  icons: {
    icon: "/favicon.png",
    apple: "/favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>): Promise<JSX.Element> {
  const currentTimestamp = (await getCachedCurrentDate()).getTime();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant:wght@300;400;500&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans&display=swap"
          rel="stylesheet"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/icon?family=Material+Icons"
        />
        <link rel="shortcut icon" href="/favicon.png" />
        <link rel="apple-touch-icon" sizes="64x64" href="/favicon.png" />
        <link rel="icon" type="image/png" sizes="64x64" href="/favicon.png" />
      </head>
      <body>
        <CurrentDateProvider timestamp={currentTimestamp}>
          <Providers>{children}</Providers>
        </CurrentDateProvider>
        {env.NODE_ENV === "production" && (
          <Script
            async
            defer
            data-website-id="08a4d8e2-bbe0-42bf-bbc1-ecb59d36402b"
            src="https://umami.keziahmoselle.fr/script.js"
            strategy="afterInteractive"
          />
        )}
        <Script async src="/scripts/cusdis.js" strategy="afterInteractive" />
        <Script
          async
          src="https://cdn.strawpoll.com/dist/widgets.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
