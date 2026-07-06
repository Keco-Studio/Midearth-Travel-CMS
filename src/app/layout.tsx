import type { Metadata } from "next";
import { AntdAppProvider } from "@/components/antd-app-provider";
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
      <body>
        <AntdAppProvider>{children}</AntdAppProvider>
      </body>
    </html>
  );
}
