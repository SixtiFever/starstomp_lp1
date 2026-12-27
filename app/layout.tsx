import type { Metadata, Viewport } from "next";
import "@fontsource/lilita-one/latin-400.css";
import "@fontsource-variable/nunito/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "StarStomp: help Zippy get home",
  description:
    "Zippy the time travelling alien is lost. Help him get home. Coming soon to the App Store and Google Play.",
};

export const viewport: Viewport = {
  themeColor: "#130d38",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
