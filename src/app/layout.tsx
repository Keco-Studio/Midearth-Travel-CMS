import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Midearth CMS",
  description: "Content management workspace for MidEarth Travel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
