import type { Metadata } from "next";
import { Geist_Mono, IBM_Plex_Sans_JP } from "next/font/google";
import "./globals.css";

const sans = IBM_Plex_Sans_JP({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const mono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Doppel-1",
  description:
    "FM-1 を自分たちで直す・作り直すためのオープンな置き換え／保守プロジェクト。CAD の正本は OpenSCAD。ハードウェアは CC BY-SA 4.0、ソフトウェアは MIT。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ja"
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-white font-sans text-neutral-900">
        {children}
      </body>
    </html>
  );
}
