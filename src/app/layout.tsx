import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { ApexProvider } from "@/context/ApexContext";

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Apex Investment | Antigravity & Multi-Asset Platform",
  description:
    "Moderní investiční platforma pro správu portfolia, frakčních nemovitostí Antigravity Architecture, akcií, ETF a kryptoměn.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="cs" className="dark" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jakarta.variable} font-sans antialiased`}
      >
        <ApexProvider>{children}</ApexProvider>
      </body>
    </html>
  );
}
