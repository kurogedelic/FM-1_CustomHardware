import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FM-1 Custom Hardware",
  description:
    "Open replacement housing (OpenSCAD) and repair notes for the FM-1. Unofficial.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
