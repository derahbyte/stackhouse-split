import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "StackHouse Split",
  description: "Simple house expense tracking for Chidera, Mario, and George."
};

export const viewport: Viewport = {
  themeColor: "#eef4f1"
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
